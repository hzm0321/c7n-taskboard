import { cp, lstat, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { ApiError } from "../shared/api-fields.mjs";

async function fileInfo(filename) {
  try {
    return await lstat(filename);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

export function createPresetSkills({ appServer, rootDirectory }) {
  const homeDirectory = os.homedir();
  const skillsDirectory = path.join(homeDirectory, ".agents", "skills");
  const modernWebGuidancePackage = path.join(rootDirectory, "node_modules", "modern-web-guidance");
  const presets = new Map([
    ["c7n-pro", {
      key: "c7nPro",
      source: path.join(rootDirectory, "presets", "c7n-pro"),
      notices: [],
    }],
    ["modern-web-guidance", {
      key: "modernWebGuidance",
      source: path.join(modernWebGuidancePackage, "skills", "modern-web-guidance"),
      notices: ["LICENSE", "THIRD_PARTY_NOTICES"].map((name) => path.join(modernWebGuidancePackage, name)),
    }],
  ]);
  for (const [id, preset] of presets) {
    preset.directory = path.join(skillsDirectory, id);
    preset.marker = path.join(preset.directory, ".taskboard-preset");
    preset.filename = path.join(preset.directory, "SKILL.md");
  }
  let pendingWrite = Promise.resolve();

  async function installation({ directory, marker, filename }) {
    const entry = await fileInfo(directory);
    if (!entry) return "absent";
    return entry.isDirectory() && (await fileInfo(marker))?.isFile() && (await fileInfo(filename))?.isFile()
      ? "managed"
      : "external";
  }

  async function writeEnabled(filename, enabled) {
    const result = await appServer.request("skills/config/write", {
      path: await realpath(filename), enabled,
    });
    if (typeof result?.effectiveEnabled !== "boolean") {
      throw new ApiError(503, "PRESET_SKILL_UNAVAILABLE", "Codex did not confirm the preset status");
    }
    return result.effectiveEnabled ? "enabled" : "disabled";
  }

  return {
    async get() {
      await pendingWrite;
      let catalog;
      const entries = await Promise.all([...presets.entries()].map(async ([id, preset]) => {
        const installed = await installation(preset);
        if (installed !== "managed") return [preset.key, installed === "absent" ? "disabled" : "external"];
        const skillPath = await realpath(preset.filename);
        catalog ??= appServer.listSkills(homeDirectory, { forceReload: true });
        const skill = (await catalog).flatMap(({ skills }) => skills).find((skill) => skill.path === skillPath);
        if (typeof skill?.enabled !== "boolean") {
          throw new ApiError(503, "PRESET_SKILL_UNAVAILABLE", `Codex did not report the ${id} preset`);
        }
        return [preset.key, skill.enabled ? "enabled" : "disabled"];
      }));
      return Object.fromEntries(entries);
    },
    async set(id, enabled) {
      const preset = presets.get(id);
      if (!preset) throw new ApiError(404, "PRESET_SKILL_NOT_FOUND", "Preset skill not found");
      const update = pendingWrite.then(async () => {
        const installed = await installation(preset);
        if (installed === "external") {
          throw new ApiError(409, "PRESET_SKILL_EXTERNAL", `The ${id} installation is externally managed`);
        }
        if (installed === "managed") return { [preset.key]: await writeEnabled(preset.filename, enabled) };
        if (!enabled) return { [preset.key]: "disabled" };

        await mkdir(skillsDirectory, { recursive: true });
        await mkdir(preset.directory);
        try {
          await cp(preset.source, preset.directory, { recursive: true });
          for (const notice of preset.notices) {
            await cp(notice, path.join(preset.directory, path.basename(notice)));
          }
          await writeFile(preset.marker, `${id}\n`);
          return { [preset.key]: await writeEnabled(preset.filename, true) };
        } catch (error) {
          await rm(preset.directory, { recursive: true, force: true });
          throw error;
        }
      });
      pendingWrite = update.catch(() => {});
      return update;
    },
  };
}
