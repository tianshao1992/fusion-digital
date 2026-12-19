'use client';

import type { EChartsCoreOption } from 'echarts/core';
import { useMemo, useState } from 'react';
import { useI18n } from '../../i18n';
import { useChartTheme } from '../charts/chart-theme';
import EfitCanvasChart from './EfitCanvasChart';
import { buildGapAwareSignalSeries } from './signal-series';
import type { EfitFrameSummary } from './types';

type EfitSignalsChartProps = {
  timeline: readonly EfitFrameSummary[];
  currentTimeMs: number;
  onSeekTimeMs?: (timeMs: number) => void;
};

export const EFIT_SIGNAL_WINDOW_MS = Object.freeze({ min: 0, max: 1000 });
const EFIT_SIGNAL_CURSOR_SERIES_ID = 'efit-signal-ip';

type EfitSignalGroupId = 'axis' | 'lcfs' | 'field' | 'safety' | 'kappa' | 'targets' | 'control' | 'position' | 'tracking';

type EfitSignal = {
  name: string;
  value: (frame: EfitFrameSummary) => number | null | undefined;
};

type EfitSignalGroup = {
  id: EfitSignalGroupId;
  label: string;
  axisName: string;
  signals: readonly EfitSignal[];
};

function chartTimeFromClick(params: unknown): number | null {
  if (!params || typeof params !== 'object' || !('value' in params)) return null;
  const value = (params as { value?: unknown }).value;
  if (!Array.isArray(value) || typeof value[0] !== 'number' || !Number.isFinite(value[0])) return null;
  return value[0];
}

export default function EfitSignalsChart({ timeline, currentTimeMs, onSeekTimeMs }: EfitSignalsChartProps) {
  const { locale, t } = useI18n();
  const chartTheme = useChartTheme();
  const [selectedGroupId, setSignalGroupId] = useState<EfitSignalGroupId>('axis');
  const [fullTargetRange, setFullTargetRange] = useState(false);
  const isSaddleShot = timeline[0]?.shot === 24149;
  const competition = !!timeline[0]?.competition;
  const maxTime = competition && timeline.at(-1)!.timeMs > EFIT_SIGNAL_WINDOW_MS.max ? 1200 : EFIT_SIGNAL_WINDOW_MS.max;
  const signalGroups = useMemo<readonly EfitSignalGroup[]>(() => {
    const ip: EfitSignal = { name: 'Ip', value: (frame) => frame.competition?.ip ?? frame.currentA / 1000 };
    const groups: EfitSignalGroup[] = [
      {
        id: 'axis',
        label: t('efit.signalGroupAxis'),
        axisName: t('efit.axisPosition'),
        signals: [ip, { name: 'Raxis', value: (frame) => frame.rAxisM }, { name: 'Zaxis', value: (frame) => frame.zAxisM }],
      },
      {
        id: 'lcfs',
        label: t('efit.signalGroupLcfs'),
        axisName: t('efit.axisLcfsRadius'),
        signals: [ip, { name: 'Rmin', value: (frame) => frame.lcfsRMinM }, { name: 'Rmax', value: (frame) => frame.lcfsRMaxM }],
      },
      {
        id: 'field',
        label: t('efit.signalGroupField'),
        axisName: t('efit.axisField'),
        signals: [ip, { name: 'B₀', value: (frame) => frame.bcentrT }],
      },
      {
        id: 'safety',
        label: t('efit.signalGroupSafety'),
        axisName: t('efit.axisSafety'),
        signals: [ip, { name: 'q95', value: (frame) => frame.q95 }],
      },
    ];
    if (!isSaddleShot && !competition) return groups;
    const hasLcfs = timeline.some((frame) => Number.isFinite(frame.lcfsRMinM) && Number.isFinite(frame.lcfsRMaxM));
    const reviewed: EfitSignalGroup[] = [
      ...groups.filter(({ id }) => id !== 'field' && (!competition || id !== 'safety') && (id !== 'lcfs' || hasLcfs)),
      {
        id: 'kappa',
        label: locale === 'en' ? 'Elongation κ' : '拉长比 κ',
        axisName: 'κ',
        signals: [ip, { name: 'κ', value: (frame) => frame.kappa }],
      },
    ];
    if (competition) return [...reviewed, {
        id: 'tracking', label: locale === 'en' ? 'Current tracking' : '电流跟踪', axisName: '',
        signals: [ip, { name: 'Ip ref', value: frame => frame.competition?.ref }],
      }, {
        id: 'control', label: locale === 'en' ? 'Control Rmin / Rmax' : '控制 Rmin / Rmax', axisName: 'Rmin / Rmax',
        signals: [ip, { name: 'Rmin', value: frame => frame.competition?.rmin },
          { name: 'Rmax', value: frame => frame.competition?.rmax }],
      }, {
        id: 'position', label: locale === 'en' ? 'Vertical position' : '垂直位置', axisName: 'Zp',
        signals: [ip, { name: 'Zp', value: frame => frame.competition?.zp }],
      }];
    return [...reviewed, {
        id: 'targets',
        label: locale === 'en' ? 'Target saddles ψN' : '靶区候选鞍点 ψN',
        axisName: 'ψN',
        signals: [
          ip,
          { name: locale === 'en' ? 'Upper ψN' : '上靶区 ψN', value: (frame) => frame.saddles?.find((s) => s.region === 'upper-target')?.psiN },
          { name: locale === 'en' ? 'Lower ψN' : '下靶区 ψN', value: (frame) => frame.saddles?.find((s) => s.region === 'lower-target')?.psiN },
        ],
      }];
  }, [isSaddleShot, competition, locale, t, timeline]);
  const activeGroup = signalGroups.find((group) => group.id === selectedGroupId) ?? signalGroups[0];
  const signalGroupId = activeGroup.id;
  const signalColors = useMemo(
    () => chartTheme.mode === 'dark'
      ? ['#45ddc7', '#80a7ff', '#ff9c70']
      : ['#287b6f', '#526fa8', '#b85b37'],
    [chartTheme.mode],
  );
  const timelineInWindow = useMemo(
    () => timeline.filter((frame) => frame.timeMs >= EFIT_SIGNAL_WINDOW_MS.min && frame.timeMs <= maxTime),
    [timeline, maxTime],
  );
  const option = useMemo<EChartsCoreOption>(() => {
    return {
      animation: false,
      backgroundColor: 'transparent',
      aria: { enabled: true, description: t('efit.signalsAria', { signals: activeGroup.signals.map((signal) => signal.name).join(' · ') }) },
      color: signalColors,
      legend: { show: false },
      grid: { left: 58, right: 52, top: 32, bottom: 50 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: chartTheme.line } },
        backgroundColor: chartTheme.tooltipBackground,
        borderColor: chartTheme.tooltipBorder,
        textStyle: { color: chartTheme.tooltipText, fontSize: 11 },
      },
      xAxis: {
        type: 'value',
        min: EFIT_SIGNAL_WINDOW_MS.min,
        max: maxTime,
        interval: 200,
        name: 't / s',
        nameLocation: 'middle',
        nameGap: 30,
        axisLine: { lineStyle: { color: chartTheme.line } },
        axisLabel: { color: chartTheme.muted, fontSize: 10, formatter: (value: number) => (value / 1000).toFixed(2) },
        nameTextStyle: { color: chartTheme.muted, fontSize: 10 },
        splitLine: { lineStyle: { color: chartTheme.grid } },
      },
      yAxis: [
        {
          type: 'value',
          name: competition ? 'Ip' : 'Ip / kA',
          scale: true,
          axisLine: { show: true, lineStyle: { color: signalColors[0] } },
          axisLabel: { color: signalColors[0], fontSize: 10,
            ...(activeGroup.id === 'targets' ? { formatter: (value: number) => value.toFixed(0) } : {}),
          },
          nameTextStyle: { color: signalColors[0], fontSize: 10 },
          splitLine: { lineStyle: { color: chartTheme.grid } },
        },
        {
          type: 'value',
          name: activeGroup.axisName,
          show: activeGroup.id !== 'tracking',
          ...(activeGroup.id === 'targets' && !fullTargetRange ? { min: 0.7, max: 1.5, interval: 0.2 } : {}),
          scale: true,
          axisLine: { show: true, lineStyle: { color: signalColors[1] } },
          axisLabel: { color: signalColors[1], fontSize: 10,
            ...(activeGroup.id === 'targets' ? { formatter: (value: number) => value.toFixed(1) } : {}),
          },
          nameTextStyle: { color: signalColors[1], fontSize: 10 },
          splitLine: { show: false },
        },
      ],
      series: activeGroup.signals.map((signal, index) => ({
        id: index === 0 ? EFIT_SIGNAL_CURSOR_SERIES_ID : `efit-signal-${activeGroup.id}-${index}`,
        name: signal.name,
        type: 'line',
        yAxisIndex: index === 0 || activeGroup.id === 'tracking' ? 0 : 1,
        data: buildGapAwareSignalSeries(timelineInWindow, signal.value),
        ...(activeGroup.id === 'targets' ? {
          tooltip: { valueFormatter: (value: unknown) => typeof value === 'number' && Number.isFinite(value)
            ? value.toFixed(index === 0 ? 1 : 4) : '—' },
        } : {}),
        connectNulls: false,
        showSymbol: false,
        lineStyle: { width: index === 0 ? 1.8 : 1.4, type: index && activeGroup.id === 'tracking' ? 'dashed' : 'solid' },
        // Downsampling can remove a null separator or a short-lived saddle.
        sampling: isSaddleShot || competition ? 'none' : 'lttb',
        markLine: index === 0 ? {
          silent: true,
          symbol: 'none',
          lineStyle: { color: chartTheme.accent, width: 1.2, type: 'dashed' as const },
          label: {
            show: true,
            color: chartTheme.mode === 'dark' ? '#13221f' : '#fffdf8',
            backgroundColor: chartTheme.accent,
            padding: [3, 6],
          },
          data: [],
        } : index === 1 && activeGroup.id === 'targets' ? {
          silent: true,
          symbol: 'none',
          lineStyle: { color: chartTheme.muted, width: 1, type: 'dashed' as const },
          label: { show: true, position: 'insideEndTop', formatter: 'ψN = 1', color: chartTheme.muted, fontSize: 10 },
          data: [{ yAxis: 1 }],
        } : undefined,
        animation: false,
      })),
    };
  }, [activeGroup, chartTheme, fullTargetRange, isSaddleShot, competition, maxTime, signalColors, t, timelineInWindow]);

  const cursorOption = useMemo<EChartsCoreOption>(() => ({
    series: [{
      id: EFIT_SIGNAL_CURSOR_SERIES_ID,
      type: 'line',
      markLine: {
        label: { formatter: `${(currentTimeMs / 1000).toFixed(3)} s` },
        data: currentTimeMs >= EFIT_SIGNAL_WINDOW_MS.min && currentTimeMs <= maxTime
          ? [{ xAxis: currentTimeMs }]
          : [],
      },
    }],
  }), [currentTimeMs, maxTime]);

  const ipRange = useMemo(() => {
    const validIp = timelineInWindow.filter((frame) => Number.isFinite(frame.currentA));
    return validIp.length
      ? `${Math.min(...validIp.map((frame) => frame.currentA / 1000)).toFixed(1)} – ${Math.max(...validIp.map((frame) => frame.currentA / 1000)).toFixed(1)} kA`
      : null;
  }, [timelineInWindow]);
  const fallback = (
    <div className="efitChartTextFallback">
      <strong>{t('efit.signalFallback')}</strong>
      <span>{t('efit.frames', { count: timelineInWindow.length.toLocaleString(locale) })}</span>
      <span>{competition ? 'AI4S · Ip / Ip ref' : ipRange ? `Ip ${ipRange}` : t('efit.noIp')}</span>
      <span>{t('efit.currentTime', { time: (currentTimeMs / 1000).toFixed(3) })}</span>
    </div>
  );

  return (
    <div className="efitSignalsChartShell">
      <div className="efitSignalToolbar">
        <div className="efitSignalLegend" aria-hidden="true">
          {activeGroup.signals.map((signal, index) => (
            <span key={signal.name}>
              <i style={{ backgroundColor: signalColors[index] }} />
              {signal.name}
            </span>
          ))}
        </div>
        <label className="efitSignalPicker">
          <span>{t('efit.signalSelect')}</span>
          <select
            value={signalGroupId}
            aria-label={t('efit.signalSelect')}
            onChange={(event) => setSignalGroupId(event.target.value as EfitSignalGroupId)}
          >
            {signalGroups.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
          </select>
        </label>
      </div>
      {signalGroupId === 'targets' && (
        <div className="efitSaddleRail efitTargetRange">
          <span>{fullTargetRange
            ? (locale === 'en' ? 'ψN · Full range' : 'ψN · 全范围')
            : (locale === 'en' ? 'ψN · Window 0.7–1.5' : 'ψN · 显示范围 0.7–1.5')}</span>
          <button type="button" onClick={() => setFullTargetRange((full) => !full)}>
            {fullTargetRange
              ? (locale === 'en' ? 'Focus 0.7–1.5' : '聚焦 0.7–1.5')
              : (locale === 'en' ? 'Show all' : '查看全部')}
          </button>
        </div>
      )}
      <EfitCanvasChart
        option={option}
        incrementalOption={cursorOption}
        ariaLabel={t('efit.signalChartAria', { signals: activeGroup.signals.map((signal) => signal.name).join(' · ') })}
        fallback={fallback}
        className="efitSignalsChart"
        onChartClick={(params) => {
          const timeMs = chartTimeFromClick(params);
          if (timeMs !== null) onSeekTimeMs?.(timeMs);
        }}
      />
    </div>
  );
}
