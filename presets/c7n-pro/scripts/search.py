#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Search - Component search tool for Choerodon UI
Usage: python search.py "<query>" [-d domain] [-l library] [-n max_results]
       python search.py "<query>" --pattern
       python search.py "<query>" --scenario
       python search.py "<query>" --template [-p "ComponentName"]

Domains: component, pattern, scenario, dataset, template
Libraries: pro, base
"""

import argparse
import sys
import io
from core import (
    CSV_CONFIG, MAX_RESULTS,
    search, search_all, get_component, get_pattern, get_scenario, get_template,
    format_output
)

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
if sys.stderr.encoding and sys.stderr.encoding.lower() != 'utf-8':
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description="Choerodon UI Component Search")
    parser.add_argument("query", help="Search query")
    parser.add_argument("--domain", "-d", choices=list(CSV_CONFIG.keys()), help="Search domain")
    parser.add_argument("--library", "-l", choices=["pro", "base"], help="Filter by library (pro or base)")
    parser.add_argument("--max-results", "-n", type=int, default=MAX_RESULTS, help=f"Max results (default: {MAX_RESULTS})")
    parser.add_argument("--json", action="store_true", help="Output as JSON")
    parser.add_argument("--pattern", action="store_true", help="Search patterns")
    parser.add_argument("--scenario", action="store_true", help="Search scenarios")
    parser.add_argument("--template", action="store_true", help="Get code template")
    parser.add_argument("--component-name", "-p", type=str, default=None, help="Component name for template")
    parser.add_argument("--all", action="store_true", help="Search all domains")

    args = parser.parse_args()

    if args.json:
        import json

    if args.template:
        result = get_template(args.query, args.component_name)
        if result:
            print(format_output({"domain": "template", "query": args.query, "count": 1, "results": [result]}))
        else:
            print(f"No template found for: {args.query}")
        return

    if args.pattern:
        result = search(args.query, "pattern", args.max_results)
    elif args.scenario:
        result = search(args.query, "scenario", args.max_results)
    elif args.all:
        result = {"domain": "all", "query": args.query, "results": [], "count": 0}
        all_results = search_all(args.query, args.max_results)
        for domain, domain_result in all_results.items():
            for r in domain_result.get("results", []):
                r["_domain"] = domain
                result["results"].append(r)
            result["count"] += domain_result.get("count", 0)
    elif args.domain:
        result = search(args.query, args.domain, args.max_results)
    else:
        result = search(args.query, "component", args.max_results)

    if args.library and result.get("results"):
        filtered = [r for r in result["results"] if r.get("Library", "").lower() == args.library.lower()]
        if filtered:
            result["results"] = filtered
            result["count"] = len(filtered)
        else:
            print(f"No results found for library: {args.library}")
            print("\nShowing all library results instead:\n")

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(format_output(result))


if __name__ == "__main__":
    main()
