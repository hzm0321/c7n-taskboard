---
name: "c7n-pro"
description: "Choerodon UI component guide. Invoke when user asks for c7n-ui/pro components, usage examples, or best practices."
---

# Choerodon UI Component Guide

Comprehensive component guide for choerodon-ui/choerodon-ui/pro development. Contains component APIs, usage patterns, best practices, and code examples searchable by category, scenario, and keywords.

## Prerequisites

Check if Python is installed:

```bash
python3 --version || python --version
```

If Python is not installed, install it based on user's OS:

**macOS:**
```bash
brew install python3
```

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install python3
```

**Windows:**
```powershell
winget install Python.Python.3.12
```

### Running skill Python scripts (no `__pycache__`)

Set `C7N_PRO_SKILL_DIR` to the absolute directory containing this `SKILL.md`. Use that directory for all script paths, regardless of the current project:

```bash
C7N_PRO_SKILL_DIR="/absolute/path/to/c7n-pro"
```

Run the scripts without writing `__pycache__/` or `.pyc` files into the skill directory.

Use **either** of the following on every run:

```bash
# Option A (recommended): environment variable
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "<query>" [-l pro|base] ...

# Option B: Python -B flag (same effect)
python3 -B "$C7N_PRO_SKILL_DIR/scripts/search.py" "<query>" [-l pro|base] ...
```

For a persistent default in your shell (e.g. zsh), you can add:

```bash
export PYTHONDONTWRITEBYTECODE=1
```

**All example commands in this skill that call `search.py` follow Option A** unless noted otherwise.

---

## How to Use This Skill

When user requests choerodon-ui component usage (find, search, how-to, example, best-practice, implement, create), follow this workflow:

### Step 1: Analyze User Requirements

Extract key information from user request:
- **Component type**: Button, Table, Modal, Form, Select, etc.
- **Usage scenario**: list-page, form-page, modal, detail-page, etc.
- **Feature keywords**: validation, pagination, filter, sort, etc.
- **Library**: pro (choerodon-ui/pro) or base (choerodon-ui)

### Step 2: Search Components (REQUIRED)

**Always start with component search** to get comprehensive API and usage information:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "<component_name> <scenario> <keywords>" [-l pro|base] [-n max_results]
```

This command:
1. Searches component database by name, category, and keywords
2. Returns component API, props, events, and usage patterns
3. Includes code examples and best practices
4. Shows related components and common combinations

**Example:**
```bash
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "Table list-page pagination filter" -l pro
```

### Step 3: Search by Scenario (as needed)

When you know the scenario but not the specific component:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "<scenario_description>" --scenario
```

**Available scenarios:**
| Scenario      | Description         | Example Keywords                       |
| ------------- | ------------------- | -------------------------------------- |
| `list-page`   | Data list with CRUD | table, pagination, filter, sort, batch |
| `form-page`   | Data entry forms    | form, validation, submit, fields       |
| `modal`       | Popup dialogs       | modal, dialog, confirm, drawer         |
| `detail-page` | Data display        | description, card, tabs, readonly      |
| `dashboard`   | Analytics display   | chart, statistic, card, grid           |

### Step 4: Search Patterns (as needed)

Get common component combination patterns:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "<pattern_name>" --pattern
```

**Available patterns:**
| Pattern         | Description               |
| --------------- | ------------------------- |
| `master-detail` | List + Detail split view  |
| `search-form`   | Query form + Result table |
| `modal-form`    | Modal with form inside    |
| `step-form`     | Multi-step wizard form    |
| `tree-table`    | Tree + Table combination  |

### Step 5: Get Code Template (as needed)

Generate starter code for common scenarios:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 "$C7N_PRO_SKILL_DIR/scripts/search.py" "<scenario>" --template [-p "ComponentName"]
```

---

## Search Reference

### Available Categories

| Category       | Components                               | Use For           |
| -------------- | ---------------------------------------- | ----------------- |
| `general`      | Button, Icon, Typography                 | Basic UI elements |
| `data-display` | Table, Tag, Badge, Timeline              | Display data      |
| `data-entry`   | TextField, Select, DatePicker, Form      | Input data        |
| `feedback`     | Modal, Notification, Message, Popconfirm | User feedback     |
| `navigation`   | Menu, Tabs, Breadcrumb, Dropdown         | Navigation        |
| `layout`       | Layout, Grid, Card, Divider              | Page structure    |

### Available Libraries

| Library | Import Path        | Focus                            |
| ------- | ------------------ | -------------------------------- |
| `pro`   | `choerodon-ui/pro` | Advanced components with DataSet |
| `base`  | `choerodon-ui`     | Basic components                 |

---

## ⚠️ Project Rules (STRICT)

### 1. DataSet Rules

#### 1.1 Field Types

| Type       | Usage                        |
| ---------- | ---------------------------- |
| `string`   | Text/Select input                   |
| `number`   | Number input                 |
| `date`     | Date picker                  |
| `dateTime` | DateTime picker              |
| `boolean`  | Checkbox/Switch              |
| `object`   | LOV with value object |

#### 1.2 Field Names MUST use enum

The `name` attribute of each `field` in `fields` should not be defined using the pure `string` type; instead, an `enum` type should be used.

```typescript
import { DataSetProps } from 'choerodon-ui/pro/lib/data-set/DataSet';
import { FieldType } from 'choerodon-ui/pro/lib/data-set/enum';

// ✅ right
export enum FN {
  CODE = 'code',
  NAME = 'name',
}

const demoDS = (): DataSetProps => ({
  fields: [
    { name: FN.CODE, type: FieldType.string },
  ],
});

// ❌ error
const badDS = () => ({
  fields: [
    { name: 'code', type: FieldType.string },
});
```

#### 1.3 MUST use DataSetProps as return type

```typescript
import { DataSetProps } from 'choerodon-ui/pro/lib/data-set/DataSet';

export const demoDS = (): DataSetProps => ({});
```

#### 1.4 MUST use useDataSet to create DataSet

```typescript
import { useDataset } from 'choerodon-ui/pro';

const ds = useDataset(() => demoDS(), []);
```
DO NOT instantiate directly in render.

#### 1.5 Event Handling

Use addEventListener for complex logic.

```typescript
// If using addEventListener, you MUST clean up manually.
useEffect(() => {
  ds.addEventListener('load', handler);
  return () => ds.removeEventListener('load', handler);
}, [ds]);
```

#### 1.6 Record Import

```typescript
// ✅ right
import C7NRecord from 'choerodon-ui/pro/lib/data-set/Record';

// ❌ error
import Record from 'choerodon-ui/pro/lib/data-set/Record';
```

---

### 2. React Rules

#### 2.1 Components MUST use React.FC

The function component is defined with the `React.FC` type.

```typescript
const App: React.FC<Props> = () => {};
```

#### 2.2 Routing

```typescript
import { RouteComponentProps } from 'react-router';

interface MatchParams {
  id: string;
}

// ✅ right
interface Props extends RouteComponentProps<MatchParams> {
  message: string;
}

const App: React.FC<Props> = ({ match: { params: { id } }, message }) => (
  <div>{id}: {message}</div>
);

// ✅ Recommendation: Use react-router hooks
const App: React.FC = () => {
  const { id } = useParams<MatchParams>();
  const history = useHistory();
  const { state } = useLocation<{ readonly: boolean }>();
  
  return <div>{id}</div>;
};
```

#### 2.3 MobX

All components using DataSet MUST be wrapped with observer.

```typescript
import { observer } from 'mobx-react-lite';

const App: React.FC<Props> = ({ message }) => {
  const ds = useMemo(() => new DataSet(config), []);
  
  return <Table dataSet={ds} />;
};

export default observer(App)
```

---

### 3. Modal Rules

#### 3.1 MUST use useModal

```typescript
import { useModal } from 'choerodon-ui/pro';

const App = () => {
  const modal = useModal();
  
  const handleOpenModal = useCallback(() => {
    modal.open({
      children: <Form />,  // Form will get context
    });
  }, [modal]);
  
  return <Button onClick={handleOpenModal}>Open Modal</Button>;
};
```

#### 3.2 Modal Config

```typescript
- destroyOnClose: true;closable:true MUST be set
- onOk MUST handle validation + submit
```

---

### 4. Button Rules

Buttons with async logic MUST handle loading state.

```typescript
// ✅ Method 1: Through the "loading" attribute
<Button loading={submitting} onClick={handleSubmit}>Submit</Button>

// ✅ Method 2: onClick returns Promise
const handleSubmit = useCallback(() => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 2000);
  });
}, []);

<Button onClick={handleSubmit}>Submit</Button>
```

---

### 5. Type System Rules

#### 5.1 Use interface for objects

DO NOT use type for object definitions.

#### 5.2 DO NOT use any

Always provide explicit types.

#### 5.3 Optional fields MUST use ?

```typescript
label?: string;
```

---

### 6. Style Rules

- MUST use kebab-case
- MUST use CSS modules

---

### 7. i18n Rules

ALL text MUST use:

```typescript
import intl from 'utils/intl';

intl.get('key').d('default')
```

Hardcoded text is NOT allowed.

---

## Code template example

### List page template (in compliance with project specifications)

```typescript
import React from 'react';
import { observer } from 'mobx-react-lite';
import { DataSet, Table, useDataSet } from 'choerodon-ui/pro';
import { Header, Content } from 'components/Page';
import intl from 'utils/intl';

import { DemoDS, FN } from './stores/demoDS';

const DemoList: React.FC = () => {
  const ds = useDataSet(() => DemoDS(), []);

  return (
    <>
      <Header title={intl.get('xxx.title').d('Demo List')} />
      <Content>
        <Table
          dataSet={ds}
          columns={[
            { name: FN.code, width: 150 },
            { name: FN.name, width: 200 },
          ]}
        />
      </Content>
    </>
  );
};

export default observer(DemoList);
```

### DataSet Template (Compliant with Project Specifications)

```typescript
import { DataSetProps } from 'choerodon-ui/pro/lib/data-set/DataSet';
import { FieldType } from 'choerodon-ui/pro/lib/data-set/enum';
import intl from 'utils/intl';

export enum FN {
  id = 'id',
  code = 'code',
  name = 'name',
  enabledFlag = 'enabledFlag',
}

export const DemoDS = (): DataSetProps => ({
  autoQuery: true,
  fields: [
    { name: FN.id, type: FieldType.number },
    { name: FN.code, type: FieldType.string, label: intl.get('xxx.code').d('Code'), required: true },
    { name: FN.name, type: FieldType.string, label: intl.get('xxx.name').d('Name'), required: true },
    { name: FN.enabledFlag, type: FieldType.boolean, label: intl.get('hzero.common.status.enable').d('Enabled'), defaultValue: true },
  ],
  transport: {
    read: { url: '/api/xxx', method: 'get' },
    submit: { url: '/api/xxx', method: 'post' },
    destroy: { url: '/api/xxx', method: 'delete' },
  },
});
```

---

## Checklist (MANDATORY BEFORE OUTPUT)

### DataSet
- [ ] enum field names
- [ ] DataSetProps type
- [ ] useDataSet initialization

### Component
- [ ] React.FC
- [ ] observer used
- [ ] routing correct
- [ ] Buttons with asynchronous operations are set to "loading"

### Types
- [ ] Define object types using interface
- [ ] no any
- [ ] optional fields correct

### Style
- [ ] kebab-case
- [ ] modularized

### i18n
- [ ] intl used
- [ ] no hardcoded text

---

Behavior Constraints (VERY IMPORTANT)
DO NOT guess component APIs
DO NOT skip search step
DO NOT generate code without DataSet when required
DO NOT violate project rules

If information is insufficient:
→ Ask for clarification OR return minimal safe output

---

Summary

This skill enforces:
Deterministic workflow
Strict coding standards
Consistent component usage
Zero ambiguity execution

## 参考文档

## Reference Documentation

- **Official Docs**: https://open.hand-china.com/choerodon-ui/zh/
- **Pro Components**: https://open.hand-china.com/choerodon-ui/zh/procmp/
- **Base Components**: https://open.hand-china.com/choerodon-ui/zh/cmp/

### Key Component Links

| Component | Pro Link                                                                           | Base Link                                                                       |
| --------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Button    | [pro/button](https://open.hand-china.com/choerodon-ui/zh/procmp/general/button)    | [cmp/button](https://open.hand-china.com/choerodon-ui/zh/cmp/general/button)    |
| Table     | [pro/table](https://open.hand-china.com/choerodon-ui/zh/procmp/data-display/table) | [cmp/table](https://open.hand-china.com/choerodon-ui/zh/cmp/data-display/table) |
| Modal     | [pro/modal](https://open.hand-china.com/choerodon-ui/zh/procmp/feedback/modal)     | [cmp/modal](https://open.hand-china.com/choerodon-ui/zh/cmp/feedback/modal)     |
| Form      | [pro/form](https://open.hand-china.com/choerodon-ui/zh/procmp/data-entry/form)     | -                                                                               |

---
