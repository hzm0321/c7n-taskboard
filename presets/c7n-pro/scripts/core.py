#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Core - BM25 search engine for Choerodon UI components
"""

import csv
import re
from pathlib import Path
from math import log
from collections import defaultdict

# ============ CONFIGURATION ============
DATA_DIR = Path(__file__).parent.parent / "data"
MAX_RESULTS = 5

CSV_CONFIG = {
    "component": {
        "file": "components.csv",
        "search_cols": ["Component", "Category", "Description", "Props_Key", "Events_Key", "Usage_Scenario", "Keywords", "Related_Components"],
        "output_cols": ["Component", "Category", "Library", "Description", "Props_Key", "Events_Key", "Usage_Scenario", "Keywords", "Related_Components"]
    },
    "pattern": {
        "file": "patterns.csv",
        "search_cols": ["Pattern_Name", "Description", "Components_Involved", "Keywords", "Best_Practice", "Common_Issues"],
        "output_cols": ["Pattern_Name", "Description", "Components_Involved", "Code_Structure", "Keywords", "Best_Practice", "Common_Issues"]
    },
    "scenario": {
        "file": "scenarios.csv",
        "search_cols": ["Scenario", "Description", "Recommended_Components", "Key_Features", "Common_Pattern", "Keywords"],
        "output_cols": ["Scenario", "Description", "Recommended_Components", "Key_Features", "Common_Pattern", "Anti_Patterns", "Severity"]
    },
    "dataset": {
        "file": "dataset.csv",
        "search_cols": ["Category", "Pattern", "Code_Example", "Description", "Keywords", "Best_Practice"],
        "output_cols": ["Category", "Pattern", "Code_Example", "Description", "Best_Practice"]
    },
    "template": {
        "file": "templates.csv",
        "search_cols": ["Template_Name", "Scenario", "Component_Name", "Description", "Keywords"],
        "output_cols": ["Template_Name", "Scenario", "Component_Name", "Code_Template", "Description"]
    }
}


# ============ BM25 SEARCH ENGINE ============
class BM25:
    """BM25 ranking function for text search."""

    def __init__(self, k1=1.5, b=0.75):
        self.k1 = k1
        self.b = b
        self.doc_lengths = []
        self.avg_doc_length = 0
        self.doc_freqs = defaultdict(int)
        self.term_freqs = []
        self.num_docs = 0

    def fit(self, documents):
        """Build index from documents."""
        self.num_docs = len(documents)
        self.doc_lengths = []
        self.term_freqs = []
        self.doc_freqs = defaultdict(int)

        for doc in documents:
            terms = self._tokenize(doc)
            self.doc_lengths.append(len(terms))

            # Count term frequencies
            tf = defaultdict(int)
            for term in terms:
                tf[term] += 1
            self.term_freqs.append(tf)

            # Count document frequencies
            for term in set(terms):
                self.doc_freqs[term] += 1

        self.avg_doc_length = sum(self.doc_lengths) / self.num_docs if self.num_docs > 0 else 0

    def _tokenize(self, text):
        """Tokenize text into terms."""
        if not text:
            return []
        # Lowercase and split on non-alphanumeric
        text = text.lower()
        # Split camelCase and PascalCase
        text = re.sub(r'([a-z])([A-Z])', r'\1 \2', text)
        # Split on non-alphanumeric
        tokens = re.findall(r'[a-z0-9]+', text)
        return tokens

    def search(self, query, top_k=5):
        """Search and return top_k document indices with scores."""
        query_terms = self._tokenize(query)
        scores = []

        for i in range(self.num_docs):
            score = 0
            for term in query_terms:
                if term in self.term_freqs[i]:
                    tf = self.term_freqs[i][term]
                    df = self.doc_freqs.get(term, 0)
                    idf = log((self.num_docs - df + 0.5) / (df + 0.5) + 1)
                    numerator = tf * (self.k1 + 1)
                    denominator = tf + self.k1 * (1 - self.b + self.b * self.doc_lengths[i] / self.avg_doc_length)
                    score += idf * numerator / denominator
            scores.append((i, score))

        # Sort by score descending
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_k]


# ============ SEARCH FUNCTIONS ============
def load_csv(filepath):
    """Load CSV file and return list of dicts."""
    if not filepath.exists():
        return []
    with open(filepath, 'r', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def search(query, domain="component", max_results=MAX_RESULTS):
    """Search in specified domain."""
    config = CSV_CONFIG.get(domain)
    if not config:
        return {"error": f"Unknown domain: {domain}"}

    filepath = DATA_DIR / config["file"]
    data = load_csv(filepath)

    if not data:
        return {"error": f"No data found in {config['file']}"}

    # Build search corpus from specified columns
    corpus = []
    for row in data:
        text = " ".join(str(row.get(col, "")) for col in config["search_cols"])
        corpus.append(text)

    # Search
    bm25 = BM25()
    bm25.fit(corpus)
    results = bm25.search(query, max_results)

    # Format results
    formatted_results = []
    for idx, score in results:
        if score > 0:
            row = {col: data[idx].get(col, "") for col in config["output_cols"]}
            row["_score"] = round(score, 3)
            formatted_results.append(row)

    return {
        "domain": domain,
        "query": query,
        "count": len(formatted_results),
        "results": formatted_results
    }


def search_all(query, max_results=3):
    """Search across all domains."""
    results = {}
    for domain in CSV_CONFIG:
        result = search(query, domain, max_results)
        if result.get("count", 0) > 0:
            results[domain] = result
    return results


def get_component(name, library=None):
    """Get specific component details."""
    result = search(name, "component", 10)
    if not result.get("results"):
        return None

    # Filter by library if specified
    if library:
        for comp in result["results"]:
            if comp.get("Library", "").lower() == library.lower():
                return comp

    # Return first match
    return result["results"][0]


def get_pattern(name):
    """Get specific pattern details."""
    result = search(name, "pattern", 5)
    if result.get("results"):
        return result["results"][0]
    return None


def get_scenario(name):
    """Get specific scenario details."""
    result = search(name, "scenario", 5)
    if result.get("results"):
        return result["results"][0]
    return None


def get_template(scenario, component_name=None):
    """Get code template."""
    result = search(scenario, "template", 5)
    if not result.get("results"):
        return None

    template = result["results"][0]

    # Replace placeholders
    if component_name:
        code = template.get("Code_Template", "")
        code = code.replace("${ComponentName}", component_name)
        template["Code_Template"] = code

    return template


# ============ UTILITY FUNCTIONS ============
def format_output(result):
    """Format search results for display."""
    if "error" in result:
        return f"Error: {result['error']}"

    output = []
    output.append(f"## Search Results")
    output.append(f"**Domain:** {result.get('domain', 'all')} | **Query:** {result.get('query', '')}")
    output.append(f"**Found:** {result.get('count', 0)} results\n")

    for i, row in enumerate(result.get('results', []), 1):
        output.append(f"### Result {i}")
        for key, value in row.items():
            if key.startswith('_'):
                continue
            value_str = str(value)
            if len(value_str) > 300:
                value_str = value_str[:300] + "..."
            output.append(f"- **{key}:** {value_str}")
        output.append("")

    return "\n".join(output)


if __name__ == "__main__":
    # Test search
    import sys
    query = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "Table"
    result = search(query, "component")
    print(format_output(result))
