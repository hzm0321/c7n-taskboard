# Choerodon UI Component Guide Skill

## 设计分析与启示

### ui-ux-pro-max skill 设计模式分析

基于对 `ui-ux-pro-max` skill 的详细分析，得出以下核心设计特点：

#### 1. 知识库驱动架构

```
data/
├── components.csv      # 组件知识库
├── patterns.csv        # 模式库
├── scenarios.csv       # 场景库
├── dataset.csv         # DataSet 使用指南
└── templates.csv       # 代码模板库
```

**启示**: 将专业知识结构化存储在 CSV 文件中，便于维护和扩展。

#### 2. BM25 搜索引擎

```python
class BM25:
    """文本搜索算法，支持中文和英文混合搜索"""
    def search(self, query, top_k=5):
        # 基于词频和文档频率的相关性评分
```

**启示**: 使用成熟的搜索算法提升查询精度，支持模糊匹配。

#### 3. 多维度搜索

| 维度 | 用途 | 示例 |
|------|------|------|
| 组件 | 查找组件 API | `Table props` |
| 模式 | 查找组合模式 | `master-detail` |
| 场景 | 查找解决方案 | `list-page crud` |
| 模板 | 获取代码模板 | `list-page --template` |

**启示**: 提供多种搜索维度，满足不同使用场景。

#### 4. 命令行工具

```bash
C7N_PRO_SKILL_DIR="/absolute/path/to/c7n-pro" # 此 README 所在目录
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "Table list" -l pro    # 搜索 pro 组件
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "crud" --scenario      # 搜索场景
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "modal" --template     # 获取模板
```

**启示**: 提供简洁的 CLI 接口，易于集成到工作流中。

---

## UWL Skill 架构

```
.cursor/skills/uwl/
├── SKILL.md                    # 技能说明文档
├── README.md                   # 设计文档（本文件）
├── data/                       # 知识库
│   ├── components.csv          # 40 个组件详细信息
│   ├── patterns.csv            # 20 种常见模式
│   ├── scenarios.csv           # 20 种业务场景
│   ├── dataset.csv             # 36 种 DataSet 用法
│   └── templates.csv           # 10 个代码模板
└── scripts/
    ├── core.py                 # BM25 搜索引擎
    └── search.py               # CLI 入口
```

---

## 核心数据结构

### components.csv

| 字段 | 说明 | 示例 |
|------|------|------|
| Component | 组件名称 | Table |
| Category | 分类 | data-display |
| Library | 库来源 | pro / base |
| Description | 描述 | Advanced data table with DataSet |
| Props_Key | 核心属性 | dataSet, columns, queryBar |
| Events_Key | 核心事件 | onRow, onPageChange |
| Usage_Scenario | 使用场景 | list-page, crud |
| Keywords | 关键词 | list, data, grid |
| Related_Components | 相关组件 | DataSet, Pagination |

### patterns.csv

| 字段 | 说明 |
|------|------|
| Pattern_Name | 模式名称 |
| Description | 模式描述 |
| Components_Involved | 涉及组件 |
| Code_Structure | 代码结构 |
| Best_Practice | 最佳实践 |
| Common_Issues | 常见问题 |

---

## 搜索算法

### BM25 评分公式

```
score = Σ IDF(term) × (tf × (k1 + 1)) / (tf + k1 × (1 - b + b × dl / avgdl))
```

其中：
- `tf`: 词频（term frequency）
- `idf`: 逆文档频率（inverse document frequency）
- `dl`: 文档长度
- `avgdl`: 平均文档长度
- `k1 = 1.5`, `b = 0.75`: 调优参数

### 搜索优化

1. **camelCase 分词**: `dataSet` → `data set`
2. **模糊匹配**: 支持部分关键词匹配
3. **多列搜索**: 同时搜索多个字段
4. **相关性排序**: 按 BM25 分数排序

---

## 使用示例

### 场景 1: 查找 Table 组件

```bash
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "Table"
```

**输出**:
- 组件名称: Table
- 库: pro
- 核心属性: dataSet, columns, queryBar, rowSelection, pagination
- 核心事件: onRow, onColumnResize, onPageChange
- 使用场景: list-page, data-display, crud

### 场景 2: 查找 CRUD 模式

```bash
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "crud" --scenario
```

**输出**:
- 场景: list-page
- 推荐组件: Table, Button, DataSet, Pagination, Modal
- 关键特性: pagination, sorting, filtering, row-selection
- 常见模式: Header + QueryBar + Table + Modal
- 反模式: Don't use native HTML; Don't skip pagination

### 场景 3: 获取代码模板

```bash
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "list-page" --template -p "User"
```

**输出**: 完整的 React 组件代码，包含：
- DataSet 配置
- Table 组件
- CRUD 操作
- 国际化支持

---

## 与其他 Skill 的对比

| 特性 | ui-ux-pro-max | uwl |
|------|---------------|-----|
| 领域 | UI/UX 设计 | Choerodon UI 组件 |
| 数据源 | CSV 知识库 | CSV 知识库 |
| 搜索算法 | BM25 | BM25 |
| 输出格式 | ASCII/Markdown | Markdown |
| 代码模板 | 设计系统生成 | 组件代码模板 |
| 持久化 | 支持 | 否 |

---

## 扩展建议

### 1. 添加更多组件

编辑 `data/components.csv` 添加新组件信息。

### 2. 添加更多模式

编辑 `data/patterns.csv` 添加新的组合模式。

### 3. 添加更多模板

编辑 `data/templates.csv` 添加新的代码模板。

### 4. 增强搜索

- 支持中文分词
- 添加同义词扩展
- 支持正则表达式

### 5. 集成到 IDE

- VS Code 插件
- IntelliJ 插件

---

## 最佳实践

### 使用原则

1. **先搜索再编码**: 使用搜索功能找到正确的组件和模式
2. **遵循模式**: 使用推荐的模式组合，避免重复造轮子
3. **检查反模式**: 注意搜索结果中的反模式提醒
4. **使用模板**: 对于常见场景，使用代码模板加速开发

### 组件选择优先级

```
choerodon-ui/pro > choerodon-ui > Native HTML
```

### DataSet 使用原则

1. 所有表单和表格都必须绑定 DataSet
2. 使用 FN enum 管理字段名
3. 使用 intl.get() 国际化标签
4. 优先使用 DataSet 的 transport 配置
