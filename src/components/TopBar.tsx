import { Upload, Settings } from "lucide-react";
import { CORE_PRESETS, type PresetCategory } from "../presets/corePresets";
import { useTranslation } from "react-i18next";
import { Button } from "./ui/Button";

export function TopBar({
    preset,
    onPreset,
    theme,
    onToggleTheme,
    viewMode,
    onToggleViewMode,
    onSettings,
    onExport,
}: {
    preset: string;
    onPreset: (v: string) => void;
    theme: "diagram" | "modern";
    onToggleTheme: () => void;
    viewMode: "diagram" | "quad";
    onToggleViewMode: () => void;
    onSettings: () => void;
    onExport?: () => void;
}) {
    const { t } = useTranslation();
    const categories: PresetCategory[] = ["수학", "물리학", "화학", "생명과학", "지구과학"];

    return (
        <div className="mx-auto max-w-[1200px] px-3 pb-2 pt-2 flex flex-col gap-2">
            {/* Row 1: Title + Dropdown */}
            <div className="flex items-center gap-3 w-full">
                <div className="flex items-center gap-2 shrink-0">
                    <svg width="24" height="24" viewBox="0 0 56 56" fill="none">
                        <path d="M10 46C10 46 18 10 28 10C38 10 46 46 46 46" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
                        <path d="M10 10C10 10 18 46 28 46C38 46 46 10 46 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.4" />
                        <circle cx="28" cy="28" r="4" fill="currentColor" opacity="0.9" />
                    </svg>
                    <span className="font-heading font-semibold tracking-tight">{t('app.title')}</span>
                </div>
                <select
                    value={preset}
                    onChange={(e) => onPreset(e.target.value)}
                    title={t('topbar.preset_tooltip')}
                    className="h-10 flex-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm outline-none w-full min-w-0"
                >
                    {categories.map((cat) => (
                        <optgroup key={cat} label={cat}>
                            {CORE_PRESETS.filter((p) => p.category === cat).map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </optgroup>
                    ))}
                </select>
            </div>

            {/* Row 2: Controls */}
            <div className="flex items-center gap-2 flex-wrap">
                <button
                    onClick={onToggleViewMode}
                    title={t('topbar.view_mode_tooltip')}
                    className="h-10 flex-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm hover:opacity-90 whitespace-nowrap"
                >
                    {viewMode === "diagram" ? t('topbar.diagram_view') : t('topbar.quad_view')}
                </button>

                <button
                    onClick={onToggleTheme}
                    title={t('topbar.theme_tooltip')}
                    className="h-10 shrink-0 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm hover:opacity-90 whitespace-nowrap"
                >
                    {theme === "diagram" ? t('settings.light_mode') : t('settings.dark_mode')}
                </button>

                {onExport && <Button variant="icon" onClick={onExport} title={t('export.title')}><Upload size={16} /></Button>}
                <Button variant="icon" onClick={onSettings} title={t('topbar.settings_tooltip')}><Settings size={16} /></Button>
            </div>
        </div>
    );
}
