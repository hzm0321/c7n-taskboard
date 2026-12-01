import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError, getPresetSkills, listProjectSkills, setPresetSkillEnabled } from "../api";
import { useTaskboardI18n } from "../i18n";
import type { PresetSkills, ProjectSkills } from "../types";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import "./ProjectSkillsView.css";

interface ProjectSkillsViewProps {
  projectId: string;
  workspacePath?: string;
  codexProjectId?: string;
  codexThreadId?: string;
}

const optionalPresets = [
  {
    key: "c7nPro",
    name: "c7n-pro",
    description: ["Choerodon UI 组件用法、API 和示例。", "Choerodon UI component usage, APIs, and examples."],
  },
  {
    key: "modernWebGuidance",
    name: "modern-web-guidance",
    description: ["查询现代 Web API、开发最佳实践和浏览器兼容性。", "Look up modern Web APIs, development best practices, and browser compatibility."],
  },
] as const;

export function ProjectSkillsView({ projectId, workspacePath, codexProjectId, codexThreadId }: ProjectSkillsViewProps) {
  const { text } = useTaskboardI18n();
  const [data, setData] = useState<ProjectSkills | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [presets, setPresets] = useState<PresetSkills | null>(null);
  const [presetLoading, setPresetLoading] = useState(true);
  const [presetSaving, setPresetSaving] = useState(false);
  const [presetError, setPresetError] = useState<string | null>(null);
  const [presetSaveError, setPresetSaveError] = useState<{ key: keyof PresetSkills; message: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setPresetLoading(true);
    setPresetError(null);
    setPresetSaveError(null);
    void getPresetSkills(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setPresets(result);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setPresets(null);
        setPresetError(err instanceof ApiError && (err.code === "LOCAL_COMPANION_REQUIRED" || err.code === "LOCAL_ONLY")
          ? text("管理预置技能需要连接本地 Taskboard 服务。", "Managing preset skills requires the local Taskboard service.")
          : text("无法读取预置技能状态，请刷新后重试。", "Couldn't read the preset skill statuses. Refresh to try again."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setPresetLoading(false);
      });
    return () => controller.abort();
  }, [revision, text]);

  async function togglePreset(key: keyof PresetSkills, enabled: boolean) {
    setPresetSaving(true);
    setPresetSaveError(null);
    try {
      const result = await setPresetSkillEnabled(key, enabled);
      setPresets((current) => current && { ...current, ...result });
      if ((result[key] === "enabled") !== enabled) {
        setPresetSaveError({ key, message: text("Codex 未应用此次设置。", "Codex did not apply this change.") });
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === "PRESET_SKILL_EXTERNAL") {
        setPresets((current) => current && { ...current, [key]: "external" });
      } else {
        setPresetSaveError({ key, message: text("无法更新技能，请重试。", "Couldn't update the skill. Try again.") });
      }
    } finally {
      setPresetSaving(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setData(null);
    setError(null);
    void listProjectSkills(projectId, { workspacePath, codexProjectId, codexThreadId }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof ApiError && (err.code === "LOCAL_COMPANION_REQUIRED" || err.code === "LOCAL_ONLY")
          ? text("读取项目技能需要连接本地 Taskboard 服务。", "Reading project skills requires the local Taskboard service.")
          : err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [projectId, workspacePath, codexProjectId, codexThreadId, revision, text]);

  return (
    <div className="project-skills-container">
      <div className="project-skills-content">
        <header className="project-skills-header">
          <div className="project-skills-heading">
            <h1>{text("技能", "Skills")}</h1>
          </div>
          <Button variant="ghost" size="icon" type="button" className="icon-button"
            aria-label={text("刷新技能列表", "Refresh skills")}
            title={text("刷新技能列表", "Refresh skills")}
            disabled={loading || presetLoading || presetSaving}
            onClick={() => setRevision((current) => current + 1)}>
            <RefreshCw />
          </Button>
        </header>

        <section aria-labelledby="project-preset-skills-title">
          <h2 className="project-skills-section-title" id="project-preset-skills-title">{text("预置技能", "Preset skills")}</h2>
          <ul className="project-skills-list">
            <li>
              <div className="project-preset-skill-heading">
                <h3>manage-taskboard</h3>
                <span className="project-preset-skill-state">{text("内置 · 常开", "Built-in · Always on")}</span>
              </div>
              <p>{text("管理 Taskboard 任务，供任务会话和自动化使用。", "Manage Taskboard issues from conversations and automations.")}</p>
            </li>
            {optionalPresets.map(({ key, name, description }) => (
              <li key={key}>
                <div className="project-preset-skill-heading">
                  <h3>{name}</h3>
                  {presets?.[key] === "external" ? (
                    <span className="project-preset-skill-state">{text("外部管理", "Externally managed")}</span>
                  ) : (
                    <Switch size="sm" aria-label={text(`启用 ${name}`, `Enable ${name}`)}
                      aria-describedby={`${name}-preset-description`}
                      checked={presets?.[key] === "enabled"}
                      disabled={!presets || presetLoading || presetSaving}
                      onCheckedChange={(enabled) => void togglePreset(key, enabled)} />
                  )}
                </div>
                <p id={`${name}-preset-description`}>
                  {text(description[0], description[1])} {text("开关对本机所有项目生效。", "This setting applies to all projects on this device.")}
                </p>
                {presetSaveError?.key === key && (
                  <p className="project-preset-skill-error" role="alert">{presetSaveError.message}</p>
                )}
              </li>
            ))}
          </ul>
          {presetError && <p className="project-preset-skill-error" role="alert">{presetError}</p>}
        </section>

        <div className="project-skills-heading project-skills-project-heading">
          <h2 className="project-skills-section-title">{text("项目技能", "Project skills")}</h2>
          {data && <span>{text(`${data.skills.length} 个技能`, `${data.skills.length} skills`)}</span>}
        </div>
        {data?.workspacePath && <p className="project-skills-workspace">{data.workspacePath}</p>}

        {loading ? (
          <p className="project-skills-status" role="status">{text("正在读取项目技能…", "Loading project skills…")}</p>
        ) : error ? (
          <div className="project-skills-status" role="alert">
            <h2>{text("无法读取项目技能", "Unable to read project skills")}</h2>
            <p>{error}</p>
            <Button variant="outline" size="sm" type="button" className="button secondary"
              onClick={() => setRevision((current) => current + 1)}>
              {text("重试", "Try again")}
            </Button>
          </div>
        ) : !data?.workspacePath ? (
          <div className="project-skills-status">
            <h2>{text("未关联工程目录", "No workspace linked")}</h2>
            <p>{text("当前项目尚未关联本机工程目录。", "This project has no local workspace linked.")}</p>
          </div>
        ) : data.skills.length === 0 ? (
          <div className="project-skills-status">
            <h2>{text("未发现技能", "No skills found")}</h2>
            <p>{text("工程的常见技能目录中没有找到 SKILL.md。", "No SKILL.md files were found in the project's standard skill directories.")}</p>
          </div>
        ) : (
          <ul className="project-skills-list" aria-label={text("项目技能", "Project skills")}>
            {data.skills.map((skill) => (
              <li key={skill.path}>
                <div className="project-skill-heading">
                  <h3>{skill.name}</h3>
                  <code>{skill.path}</code>
                </div>
                <p>{skill.description || text("暂无说明", "No description")}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
