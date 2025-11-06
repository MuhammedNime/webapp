import { geometrySolver } from './solvers/geometrySolver.js';
import { matrixSolver } from './solvers/matrixSolver.js';
import { calculusSolver } from './solvers/calculusSolver.js';


export const localSolver = {
    solve(queryOrData) {
        let solutionData = null;

        if (typeof queryOrData === 'object' && queryOrData !== null && queryOrData.type === 'structured_problem') {
            console.log('🔍 LocalSolver: Routing structured data for tool:', queryOrData.tool);
            
            try {
                switch (queryOrData.tool) {
                    case 'geometry_solver':
                        solutionData = geometrySolver.solve(queryOrData);
                        break;
                    case 'matrix_solver':
                        solutionData = matrixSolver.solve(queryOrData);
                        break;
                    case 'calculus_solver': 
                        solutionData = calculusSolver.solve(queryOrData);
                        break;
                    default:
                        console.warn('Unknown tool:', queryOrData.tool);
                }
            } catch (error) {
                console.error(`Error in local solver tool "${queryOrData.tool}":`, error);
                return null; // إذا فشل المحلل المحلي، أرسل إلى Gemini
            }
        }

        if (solutionData && solutionData.finalResult) {
            console.log('✅ Local solution found:', solutionData);
            return this.formatResponse(solutionData.title, solutionData.finalResult, solutionData.steps);
        }
        
        console.log('⚠️ No local solution found. Passing to Gemini.');
        return null;
    },

    formatResponse(title, finalResult, steps = []) {
        // ... (كود التنسيق يبقى كما هو من الرد السابق)
        let html = `<div class="local-solution-container" style="border-left: 4px solid var(--primary-color); padding: 15px; background: rgba(102,126,234,0.05); border-radius: 8px; margin: 10px 0;">`;
        html += `<h3 style="margin-top: 0; color: var(--primary-color);">⚡ ${title} (حل محلي سريع)</h3>`;

        if (steps && steps.length > 0) {
            html += '<details open style="cursor: pointer; margin-top: 10px;">'; // open by default
            html += '<summary style="font-weight: 700;">📝 خطوات الحل</summary>';
            html += '<div style="padding-top: 10px;">';
            steps.forEach((step, idx) => {
                html += `<div class="step" style="background: var(--bg-container); padding: 10px; border-radius: 5px; margin-bottom: 8px;">
                    <strong>الخطوة ${idx + 1}:</strong> ${step.explanation}
                    ${step.equation ? `<div style="margin-top: 8px; direction: ltr; text-align: center; overflow-x: auto; padding: 5px;">$$${step.equation}$$</div>` : ''}
                </div>`;
            });
            html += '</div></details>';
        }

        html += `<div class="final-result" style="background: var(--bg-input-area); padding: 15px; border-radius: 8px; margin-top: 15px;">
            <h4 style="margin-top: 0;">✅ النتيجة النهائية:</h4>
            <div style="text-align: center; overflow-x: auto; padding: 5px;">$$${finalResult}$$</div>
        </div>`;
        html += '</div>';
        return html;
    },

    // دالة مساعدة لتنسيق المصفوفات
    formatMatrix(matrix) {
        if (!matrix) return '';
        const arr = Array.isArray(matrix) ? matrix : matrix.toArray?.() || [];
        let latex = '\\begin{pmatrix}\n';
        latex += arr.map(row => 
            row.map(val => math.format(val, 4)).join(' & ')
        ).join(' \\\\\n');
        latex += '\n\\end{pmatrix}';
        return latex;
    }
};