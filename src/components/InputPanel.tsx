import React from "react";
import { useTranslation } from "react-i18next";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";

export function InputPanel({
    editor,
    errors,
    onRender,
    paramSlider,
}: {
    editor: React.ReactNode;
    errors: string[];
    onRender: () => void;
    paramSlider?: React.ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-2">
            <Card className="backdrop-blur p-4">
                <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{t('mobile.input')}</div>
                    <Button variant="primary" onClick={onRender} className="h-8 px-4 text-sm">
                        {t('input.render')}
                    </Button>
                </div>

                <div className="mt-2">{editor}</div>

                {errors.length > 0 && (
                    <div className="mt-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-600">
                        {errors.slice(0, 3).map((e, i) => (
                            <div key={i}>{e}</div>
                        ))}
                    </div>
                )}

                <div className="mt-2 text-[11px] text-[var(--muted)]">
                    {t('input.tip')}
                </div>
            </Card>

            {paramSlider}
        </div>
    );
}
