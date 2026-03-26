import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePlaybackRuntime } from '../../src/hooks/usePlaybackRuntime';

describe('usePlaybackRuntime', () => {
    it('initializes with default state', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        expect(result.current.tRef.current).toBe(0);
        expect(result.current.playingRef.current).toBe(false);
        expect(result.current.speedRef.current).toBe(1);
        expect(result.current.isPlaying).toBe(false);
    });

    it('setPlaying updates both ref and state', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.setPlaying(true));
        expect(result.current.playingRef.current).toBe(true);
        expect(result.current.isPlaying).toBe(true);

        act(() => result.current.setPlaying(false));
        expect(result.current.playingRef.current).toBe(false);
        expect(result.current.isPlaying).toBe(false);
    });

    it('setSpeed updates speedRef', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.setSpeed(2.5));
        expect(result.current.speedRef.current).toBe(2.5);
    });

    it('setLoopT updates loopTRef', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.setLoopT(5));
        expect(result.current.loopTRef.current).toBe(5);

        act(() => result.current.setLoopT(null));
        expect(result.current.loopTRef.current).toBeNull();
    });

    it('seek01 maps normalized position to t value', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.seek01(0, 2, 8));
        expect(result.current.tRef.current).toBe(2);

        act(() => result.current.seek01(1, 2, 8));
        expect(result.current.tRef.current).toBe(8);

        act(() => result.current.seek01(0.5, 0, 10));
        expect(result.current.tRef.current).toBe(5);
    });

    it('seek01 clamps out-of-range values', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.seek01(-0.5, 0, 10));
        expect(result.current.tRef.current).toBe(0);

        act(() => result.current.seek01(1.5, 0, 10));
        expect(result.current.tRef.current).toBe(10);
    });

    it('step advances t when playing', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.setPlaying(true));
        act(() => result.current.step(0.5, 0, 10));
        expect(result.current.tRef.current).toBeCloseTo(0.5);
    });

    it('step does not advance when paused', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => result.current.seek01(0.5, 0, 10)); // t=5
        act(() => result.current.step(1.0, 0, 10));
        expect(result.current.tRef.current).toBe(5); // unchanged
    });

    it('step respects speed multiplier', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => {
            result.current.setPlaying(true);
            result.current.setSpeed(3);
        });
        act(() => result.current.step(0.5, 0, 10));
        expect(result.current.tRef.current).toBeCloseTo(1.5);
    });

    it('step wraps to tmin when exceeding tmax', () => {
        const { result } = renderHook(() => usePlaybackRuntime());

        act(() => {
            result.current.setPlaying(true);
            result.current.seek01(0.95, 0, 10); // t=9.5
        });
        act(() => result.current.step(1.0, 0, 10)); // t=10.5 → wraps to 0
        expect(result.current.tRef.current).toBe(0);
    });

    it('callbacks have stable identity across renders', () => {
        const { result, rerender } = renderHook(() => usePlaybackRuntime());

        const first = {
            setPlaying: result.current.setPlaying,
            setSpeed: result.current.setSpeed,
            seek01: result.current.seek01,
            step: result.current.step,
        };

        rerender();

        expect(result.current.setPlaying).toBe(first.setPlaying);
        expect(result.current.setSpeed).toBe(first.setSpeed);
        expect(result.current.seek01).toBe(first.seek01);
        expect(result.current.step).toBe(first.step);
    });
});
