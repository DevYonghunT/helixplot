import { describe, it, expect } from 'vitest';
import { ExpressionParser } from '../../src/core/ExpressionParser';
import { ModeDetector } from '../../src/core/ModeDetector';
import { Sampler } from '../../src/core/Sampler';
import { latexToExpr } from '../../src/utils/latexToExpr';

/**
 * Tests for the data pipeline used by useHelixState:
 * input → parse → detect mode → sample
 */

describe('useHelixState data pipeline', () => {
    describe('parse → detect → sample flow', () => {
        it('processes a simple parametric curve end-to-end', () => {
            const code = `x(t) = cos(t)\ny(t) = sin(t)\nz(t) = t\ntmin = 0\ntmax = 6.28`;
            const { definitions, errors } = ExpressionParser.parse(code);

            expect(errors).toHaveLength(0);
            expect(definitions).toHaveProperty('x');
            expect(definitions).toHaveProperty('y');
            expect(definitions).toHaveProperty('z');

            const mode = ModeDetector.detect(definitions);
            expect(mode).toBe('curve');

            const result = Sampler.sample(definitions, {
                mode: 'curve',
                tRange: [0, 6.28],
                tSamples: 100,
            });

            expect(result.points.length).toBe(100);
            expect(result.validity.length).toBe(100);
            // First point should be near (1, 0, 0)
            expect(result.points[0].x).toBeCloseTo(1, 1);
            expect(result.points[0].y).toBeCloseTo(0, 1);
            expect(result.points[0].z).toBeCloseTo(0, 1);
        });

        it('processes a complex function end-to-end', () => {
            const code = `f(t) = exp(i*t)\ntmin = 0\ntmax = 6.28`;
            const { definitions, errors } = ExpressionParser.parse(code);

            expect(errors).toHaveLength(0);
            expect(definitions).toHaveProperty('f');

            const mode = ModeDetector.detect(definitions);
            expect(mode).toBe('complex');

            const result = Sampler.sample(definitions, {
                mode: 'complex',
                tRange: [0, 6.28],
                tSamples: 50,
            });

            expect(result.points.length).toBe(50);
            // f(0) = exp(0) = 1, so x=0, y=Re=1, z=Im=0
            expect(result.points[0].y).toBeCloseTo(1, 1);
            expect(result.points[0].z).toBeCloseTo(0, 1);
        });

        it('handles surface mode', () => {
            const code = `z(x,y) = sin(x) * cos(y)`;
            const { definitions, errors } = ExpressionParser.parse(code);

            expect(errors).toHaveLength(0);

            const mode = ModeDetector.detect(definitions);
            expect(mode).toBe('surface');

            const result = Sampler.sample(definitions, {
                mode: 'surface',
                tRange: [0, 1],
                tSamples: 10,
                xRange: [-3, 3],
                yRange: [-3, 3],
                gridSize: [10, 10],
            });

            expect(result.points.length).toBe(100); // 10 * 10 grid
            expect(result.grid).toBeDefined();
            expect(result.grid!.length).toBe(10);
        });
    });

    describe('latex → code conversion in pipeline', () => {
        it('converts LaTeX fraction to valid expression', () => {
            const { expr, error } = latexToExpr('\\frac{1}{2}');
            expect(error).toBeNull();
            expect(expr).toContain('/');
        });

        it('converts LaTeX trig to valid expression', () => {
            const { expr, error } = latexToExpr('\\sin(t)');
            expect(error).toBeNull();
            expect(expr).toContain('sin');
        });
    });

    describe('error handling in pipeline', () => {
        it('reports parse errors for invalid input', () => {
            const { errors } = ExpressionParser.parse('no equals sign here');
            expect(errors.length).toBeGreaterThan(0);
        });

        it('handles expressions with undefined variables gracefully', () => {
            const code = `x(t) = cos(undefined_var)\ny(t) = sin(t)\nz(t) = 0\ntmin = 0\ntmax = 1`;
            const { definitions } = ExpressionParser.parse(code);

            const result = Sampler.sample(definitions, {
                mode: 'curve',
                tRange: [0, 1],
                tSamples: 10,
            });

            // Should not crash, produces points (possibly NaN/invalid)
            expect(result.points.length).toBe(10);
        });

        it('handles division by zero gracefully', () => {
            const code = `x(t) = 1/t\ny(t) = t\nz(t) = 0\ntmin = -1\ntmax = 1`;
            const { definitions } = ExpressionParser.parse(code);

            const result = Sampler.sample(definitions, {
                mode: 'curve',
                tRange: [-1, 1],
                tSamples: 21, // odd count so t=0 is exact midpoint (index 10)
            });

            // Should produce points without crashing
            expect(result.points.length).toBe(21);
            // Some points near t=0 should have large or infinite x values
            // The sampler handles these gracefully without throwing
            expect(result.validity.length).toBe(21);
        });
    });
});
