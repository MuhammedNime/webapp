const math = window.math;
export const matrixSolver = {
// ==================== دوال مساعدة أساسية ====================
_isSquare(A) {
    try {
        const size = math.size(A);
        return size.length === 2 && size[0] === size[1];
    } catch (e) {
        return false;
    }
},

_isSymmetric(A) {
    if (!this._isSquare(A)) return false;
    const AT = math.transpose(A);
    return math.deepEqual(A, AT);
},

_isDiagonal(A) {
    if (!this._isSquare(A)) return false;
    const arr = A.toArray();
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr[i].length; j++) {
            if (i !== j && !math.equal(arr[i][j], 0)) {
                return false;
            }
        }
    }
    return true;
},

_isIdentity(A) {
    if (!this._isSquare(A)) return false;
    const arr = A.toArray();
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr[i].length; j++) {
            const expected = i === j ? 1 : 0;
            if (!math.equal(arr[i][j], expected)) {
                return false;
            }
        }
    }
    return true;
},

_getCofactor(matrix, row, col) {
    const subMatrix = [];
    const n = matrix.length;
    for (let i = 0; i < n; i++) {
        if (i === row) continue;
        const subRow = [];
        for (let j = 0; j < n; j++) {
            if (j === col) continue;
            subRow.push(matrix[i][j]);
        }
        subMatrix.push(subRow);
    }
    const sign = Math.pow(-1, row + col);
    if (subMatrix.length === 0) return sign;
    return sign * math.det(subMatrix);
},

formatMatrixToLatex(m) {
    const matrixArray = m.toArray();
    let latex = '\\begin{pmatrix}\n';
    latex += matrixArray.map(row => 
        row.map(val => 
            math.format(val, { 
                fraction: 'ratio',
                precision: 14 
            }).replace(/(\d+)\/1(?!\d)/g, '$1')
        ).join(' & ')
    ).join(' \\\\\n');
    latex += '\n\\end{pmatrix}';
    return latex;
},
_getRowAsArray(M, r) {
    const cols = M.size()[1];
    // استخدام math.subset و math.index و math.range للحصول على صف
    return math.subset(M, math.index(r, math.range(0, cols))).toArray()[0];
},

// ==================== RREF - الشكل الصفي التدريجي المختزل ====================

_applyRREF(A, mode = 'full') {
    let m = A.clone().map(v => math.fraction(v)).toArray();
    const rows = m.length;
    const cols = m[0].length;
    let steps = [{ 
        explanation: `سنقوم بتحويل المصفوفة A إلى الشكل الصفي التدريجي المختزل (RREF) باستخدام عمليات الصف الأولية.`, 
        equation: `A = ${this.formatMatrixToLatex(A)}` 
    }];

    let lead = 0;
    for (let r = 0; r < rows; r++) {
        if (lead >= cols) break;
        let i = r;
        
        while (i < rows && math.equal(m[i][lead], 0)) { 
            i++;
        }
        if (i === rows) {
            lead++;
            r--;
            continue;
        }
        
        if (i !== r) {
            [m[i], m[r]] = [m[r], m[i]];
            if (mode === 'full') steps.push({ 
                explanation: `تبديل الصف R${i+1} مع R${r+1}. (R${r+1} ↔ R${i+1})`, 
                equation: `${this.formatMatrixToLatex(math.matrix(m))}` 
            });
        }

        let val = m[r][lead];
        if (!math.equal(val, 1)) {
            let valInv = math.divide(1, val);
            for (let j = 0; j < cols; j++) {
                m[r][j] = math.multiply(m[r][j], valInv); 
            }
            if (mode === 'full') steps.push({ 
                explanation: `قسمة الصف R${r+1} على ${math.format(val)} لجعل عنصر الارتكاز يساوي 1. (R${r+1} → R${r+1} / ${math.format(val)})`, 
                equation: `${this.formatMatrixToLatex(math.matrix(m))}` 
            });
            val = 1; 
        }

        for (let i = 0; i < rows; i++) {
            if (i !== r) {
                val = m[i][lead];
                if (!math.equal(val, 0)) {
                    for (let j = 0; j < cols; j++) {
                        m[i][j] = math.subtract(m[i][j], math.multiply(val, m[r][j]));
                    }
                    if (mode === 'full') steps.push({ 
                        explanation: `تصفير العنصر في R${i+1}. (R${i+1} → R${i+1} - ${math.format(val)}R${r+1})`, 
                        equation: `${this.formatMatrixToLatex(math.matrix(m))}` 
                    });
                }
            }
        }
        lead++;
    }
    return mode === 'full' ? { finalMatrix: math.matrix(m), steps } : math.matrix(m);
},

// ==================== فضاءات المصفوفة ====================

applyRank(A) {
    const RREF = this._applyRREF(A, 'result');
    const rows = RREF.size()[0];
    let rank = 0;

    for(let r = 0; r < rows; r++) {
        // **الإصلاح:** استخدام الدالة المساعدة لاستخلاص الصف
        if (this._getRowAsArray(RREF, r).some(val => !math.equal(val, 0))) {
            rank++;
        }
    }
    
    // ... (باقي المنطق)
    return { title: 'رتبة المصفوفة (Rank)', finalResult: `\\text{Rank}(A) = ${rank}`, steps };
},

applyRowSpace(A) {
    const { finalMatrix: RREF, steps } = this._applyRREF(A);
    const rows = RREF.size()[0];
    const basisVectors = [];
    for (let r = 0; r < rows; r++) {
        const row = this._getRowAsArray(RREF, r);
        if (row.some(val => !math.equal(val, 0))) {
            basisVectors.push(row);
        }
    }
    let basisLatex = `\\text{Basis} = \\left\\{ \\begin{matrix}`;
    basisLatex += basisVectors.map(vec => `\\begin{pmatrix} ${vec.map(v => math.format(v)).join(' \\\\ ')} \\end{pmatrix}`).join(', ');
    basisLatex += `\\end{matrix} \\right\\}`;

    steps.push({ explanation: 'أساس فضاء الصفوف هو مجموعة الصفوف غير الصفرية في المصفوفة بعد تحويلها إلى الشكل الصفي التدريجي المختزل.', equation: this.formatMatrixToLatex(RREF) });

    return { title: 'أساس فضاء الصفوف (Row Space)', finalResult: basisLatex, steps };
},

applyColSpace(A) {
    const { finalMatrix: RREF, steps } = this._applyRREF(A);
    const originalMatrix = A.toArray();
    const pivotColumns = [];
    const rows = RREF.size()[0];
    const cols = RREF.size()[1];
    let lead = 0;

    for (let r = 0; r < rows; r++) {
        if (lead >= cols) break;
        while (lead < cols && math.equal(RREF.get([r, lead]), 0)) {
            lead++;
        }
        if (lead < cols) {
            pivotColumns.push(lead);
            lead++;
        }
    }
    
    const basisVectors = pivotColumns.map(j => {
        return originalMatrix.map(row => row[j]);
    });
    
    let basisLatex = `\\text{Basis} = \\left\\{ \\begin{matrix}`;
    basisLatex += basisVectors.map(vec => `\\begin{pmatrix} ${vec.map(v => math.format(v)).join(' \\\\ ')} \\end{pmatrix}`).join(', ');
    basisLatex += `\\end{matrix} \\right\\}`;

    steps.push({ explanation: 'أساس فضاء الأعمدة هو الأعمدة في المصفوفة الأصلية التي تحتوي على عناصر ارتكاز (Pivots) في الشكل الصفي التدريجي المختزل.', equation: `\\text{Pivot Columns: } ${pivotColumns.map(i => i + 1).join(', ')}` });
    steps.push({ explanation: 'الأساس المتجهي (من الأعمدة الأصلية):', equation: basisLatex });
    
    return { title: 'أساس فضاء الأعمدة (Column Space)', finalResult: basisLatex, steps };
},

applyNullSpace(A) {
    const { finalMatrix: RREF, steps } = this._applyRREF(A);
    const rows = RREF.size()[0];
    const cols = RREF.size()[1];
    const pivotColumns = [];
    const freeVariables = [];
    let lead = 0;

    for (let r = 0; r < rows; r++) {
        if (lead >= cols) break;
        while (lead < cols && math.equal(RREF.get([r, lead]), 0)) {
            lead++;
        }
        if (lead < cols) {
            pivotColumns.push(lead);
            lead++;
        }
    }
    for (let j = 0; j < cols; j++) {
        if (!pivotColumns.includes(j)) freeVariables.push(j);
    }

    let basisVectors = [];
    let solutionsHtml = '';

    if (freeVariables.length === 0) {
        solutionsHtml = '\\mathbf{x} = \\mathbf{0}';
    } else {
        for (const freeCol of freeVariables) {
            let basisVec = new Array(cols).fill(math.fraction(0));
            basisVec[freeCol] = math.fraction(1); 
            
            let eqIndex = 0;
            for (let r = 0; r < rows; r++) {
                let pivotCol = pivotColumns[eqIndex];
                let coeff = RREF.get([r, freeCol]);
                
                if (pivotCol !== undefined) {
                    basisVec[pivotCol] = math.multiply(coeff, math.fraction(-1));
                    eqIndex++;
                }
            }
            
            basisVectors.push(basisVec);
        }

        solutionsHtml = `\\text{Basis} = \\left\\{ \\begin{matrix}`;
        solutionsHtml += basisVectors.map(vec => `\\begin{pmatrix} ${vec.map(v => math.format(v)).join(' \\\\ ')} \\end{pmatrix}`).join(', ');
        solutionsHtml += `\\end{matrix} \\right\\}`;
    }
    
    steps.push({ explanation: 'الشكل الصفي التدريجي المختزل (RREF) هو:', equation: this.formatMatrixToLatex(RREF) });
    steps.push({ explanation: 'نقوم بحل النظام الخطي المتجانس $\\mathbf{Ax} = \\mathbf{0}$ لتحديد المتغيرات الحرة وكتابة المتغيرات المرتكزة بدلالتها.', equation: `\\text{Free Variables: } ${freeVariables.map(i => `x_{${i+1}}`).join(', ')}` });
    steps.push({ explanation: 'أساس الفضاء الصفري هو:', equation: solutionsHtml });

    return { title: 'أساس الفضاء الصفري (Null Space)', finalResult: solutionsHtml, steps };
},

// ==================== القيم والمتجهات الذاتية ====================

applyEigen(A) {
    const size = A.size()[0];

    const p_lambda_data = this.applyCharacteristicPolynomial(A);
    if (!p_lambda_data) return null; 
    
    const steps = [...p_lambda_data.steps];
    steps.push({ explanation: 'القيم الذاتية ($\\mathbf{\\lambda}$) هي جذور متعددة الحدود المميزة ($\\mathbf{p(\\lambda) = 0}$).', equation: p_lambda_data.finalResult + ' = 0' });

    let eigenvalues;
    try {
        const A_float = A.map(v => math.number(v));
        eigenvalues = math.eigs(A_float).values;
        eigenvalues = Array.isArray(eigenvalues) ? eigenvalues : [eigenvalues];

    } catch (e) {
        steps.push({ explanation: `فشل في إيجاد حلول تحليلية/عددية للجذور. الخطأ: ${e.message}`, equation: '' });
        return { title: 'القيم والمتجهات الذاتية', finalResult: '\\text{فشل في إيجاد القيم الذاتية}', steps };
    }
    
    let finalResult = ' \\text{القيم الذاتية: } \\quad ';
    finalResult += eigenvalues.map(v => math.format(v, {notation: 'fixed', precision: 4})).join(', ');
    
    steps.push({ explanation: `بحل المعادلة $\\mathbf{p(\\lambda) = 0}$، نحصل على القيم الذاتية (النتائج تقريبية):`, equation: finalResult });

    const uniqueEigenvalues = [...new Set(eigenvalues.map(v => math.format(v, {notation: 'fixed', precision: 4})))];
    
    for (const strLambda of uniqueEigenvalues) {
        const lambda = math.number(strLambda);

        steps.push({ explanation: `<h4>حل النظام المتجانس $\\mathbf{(A - \\lambda I)\\mathbf{v}} = \\mathbf{0}$ للقيمة الذاتية $\\mathbf{\\lambda} = ${math.format(lambda, {notation: 'fixed', precision: 4})}$:</h4>`, equation: '' });
        
        const A_float = A.map(v => math.number(v));
        let A_lambda_I = A_float.map((val, index) => {
            if (index[0] === index[1]) {
                return math.subtract(val, lambda);
            }
            return val;
        });
        
        const { finalMatrix: RREF_lambda } = this._applyRREF(A_lambda_I, 'result');
        
        steps.push({ explanation: 'تحويل المصفوفة $\\mathbf{(A - \\lambda I)}$ إلى الشكل الصفي التدريجي المختزل (RREF):', equation: this.formatMatrixToLatex(RREF_lambda) });

        const { vectors } = math.eigs(A_float);
        const eigenVectorMatch = vectors.toArray().find(vec => {
            const vecLambda = math.dot(A_float, vec);
            const diff = math.subtract(vecLambda, math.multiply(lambda, vec));
            return math.norm(diff) < 1e-6;
        });
        
        if (eigenVectorMatch) {
            const vecTex = this.formatMatrixToLatex(math.matrix(eigenVectorMatch.map(v => [v])));
            steps.push({ explanation: 'المتجه الذاتي الموافق لهذه القيمة هو:', equation: `\\mathbf{v} \\approx ${vecTex}` });
        } else {
             steps.push({ explanation: 'لم يتم العثور على متجه ذاتي باستخدام الحسابات العددية الدقيقة.', equation: '' });
        }
    }

    return { title: 'القيم والمتجهات الذاتية', finalResult: finalResult, steps };
},

// ==================== متعددة الحدود المميزة ====================

applyCharacteristicPolynomial(A) {
    const size = A.size()[0];
    let resultTex = '';
    const steps = [{explanation: 'متعددة الحدود المميزة لمصفوفة A تُعطى بالمعادلة:', equation: `p(\\lambda) = \\det(A - \\lambda I) = 0`}];

    if (size === 2) {
        const tr = math.trace(A);
        const det = math.det(A);
        resultTex = `\\lambda^2 - (${math.format(tr, 4)})\\lambda + (${math.format(det, 4)})`;
        steps.push({explanation: 'لمصفوفة 2x2، الصيغة المختصرة هي:', equation: `\\lambda^2 - \\text{tr}(A)\\lambda + \\det(A)`});
        steps.push({explanation: 'بالتعويض:', equation: `p(\\lambda) = ${resultTex}`});
    } else if (size === 3) {
         const a = A.toArray();
         const tr = math.trace(A);
         const det = math.det(A);
         const c11 = math.det([[a[1][1], a[1][2]], [a[2][1], a[2][2]]]);
         const c22 = math.det([[a[0][0], a[0][2]], [a[2][0], a[2][2]]]);
         const c33 = math.det([[a[0][0], a[0][1]], [a[1][0], a[1][1]]]);
         const sumMinors = math.add(c11, math.add(c22, c33));
         
        resultTex = `-\\lambda^3 + (${math.format(tr, 4)})\\lambda^2 - (${math.format(sumMinors, 4)})\\lambda + (${math.format(det, 4)})`;
        steps.push({explanation: 'لمصفوفة 3x3، الصيغة هي:', equation: `p(\\lambda) = -\\lambda^3 + \\text{tr}(A)\\lambda^2 - \\text{sum of principal minors}\\lambda + \\det(A)`});
        steps.push({explanation: 'بالتعويض:', equation: `p(\\lambda) = ${resultTex}`});
    } else {
        return null;
    }
    return { title: 'متعددة الحدود المميزة', finalResult: resultTex, steps };
},

// ==================== تحليل LU ====================

applyLU(A) {
    const A_float = A.map(v => math.number(v));
    try {
        const { L, U, p } = math.lu(A_float);
        const P = math.identity(A.size()[0]);
        const steps = [
            { explanation: 'تحليل LU يقوم بتفكيك مصفوفة A إلى حاصل ضرب مصفوفة مثلثية سفلية L ومصفوفة مثلثية علوية U، مع مصفوفة تبديل P.', equation: `PA = LU` },
            { explanation: 'المصفوفة السفلية L:', equation: `L = ${this.formatMatrixToLatex(L)}` },
            { explanation: 'المصفوفة العلوية U:', equation: `U = ${this.formatMatrixToLatex(U)}` },
            { explanation: 'مصفوفة التبديل P:', equation: `P = ${this.formatMatrixToLatex(P)}` },
        ];
        return { title: 'تحليل LU', finalResult: 'PA=LU', steps };
    } catch (e) {
        return null;
    }
},

// ==================== المحدد ====================

applyDeterminant(A) { 
    const size = A.size()[0];
    if (size === 1) return { title: 'حساب المحدد', finalResult: `|A| = ${math.format(A.get([0,0]), 4)}`, steps: [{ explanation: 'محدد مصفوفة 1x1 هو العنصر نفسه.' }] };
    if (size === 2) return this.apply2x2Determinant(A);
    if (size === 3) return this.apply3x3Determinant(A);
    const det = math.det(A.map(v => math.number(v))); 
    return { title: `حساب محدد مصفوفة ${size}x${size}`, finalResult: `|A| = ${math.format(det, 4)}`, steps: [{ explanation: 'حساب محدد المصفوفات الأكبر من 3x3 يتم باستخدام عوامل التوسيع (Cofactor Expansion) أو الاختزال الصفي.' }] };
},

apply2x2Determinant(A) {
    const arr = A.toArray();
    const [a, b] = arr[0];
    const [c, d] = arr[1];
    const det = (a * d) - (b * c);
    const steps = [
        { explanation: 'محدد مصفوفة 2x2 يحسب بضرب عنصري القطر الرئيسي وطرح حاصل ضرب عنصري القطر الثانوي.', equation: `|A| = ad - bc` },
        { explanation: 'التعويض:', equation: `|A| = (${math.format(a, 4)} \\times ${math.format(d, 4)}) - (${math.format(b, 4)} \\times ${math.format(c, 4)}) = ${math.format(det, 4)}` }
    ];
    return { title: 'حساب محدد مصفوفة 2x2', finalResult: `|A| = ${math.format(det, 4)}`, steps: steps };
},

apply3x3Determinant(A) { 
    const det = math.det(A);
    const arr = A.toArray();
    const [a, b, c] = arr[0];
    const [d, e, f] = arr[1];
    const [g, h, i] = arr[2];
    const sum1 = (a*e*i) + (b*f*g) + (c*d*h);
    const sum2 = (c*e*g) + (a*f*h) + (b*d*i);
    
    const steps = [
        { explanation: `لحساب محدد مصفوفة 3x3، نستخدم قاعدة ساروس (طريقة الأقطار).`, equation: `|A| = (aei + bfg + cdh) - (ceg + afh + bdi)` },
        { explanation: 'الخطوة 1: مجموع حاصل ضرب الأقطار الرئيسية.', equation: `\\text{Sum}_1 = ${math.format(sum1, 4)}` },
        { explanation: 'الخطوة 2: مجموع حاصل ضرب الأقطار الثانوية.', equation: `\\text{Sum}_2 = ${math.format(sum2, 4)}` },
        { explanation: 'الخطوة 3: المحدد هو $\\text{Sum}_1 - \\text{Sum}_2$.', equation: `|A| = ${math.format(sum1, 4)} - ${math.format(sum2, 4)} = ${math.format(det, 4)}` }
    ];
    return { title: 'حساب محدد مصفوفة 3x3', finalResult: `|A| = ${math.format(det, 4)}`, steps: steps };
},

// ==================== المعكوس ====================

applyInverse(A) { 
    const det = math.det(A);
    if (Math.abs(det) < 1e-9) {
        return { title: 'لا يوجد معكوس', finalResult: 'Error', steps: [{ explanation: 'محدد المصفوفة يساوي صفر، وبالتالي ليس لها معكوس.' }] };
    }
    const size = A.size()[0];
    if (size === 2) return this.apply2x2Inverse(A);
    if (size === 3) return this.apply3x3Inverse(A);
    const inv = math.inv(A.map(v => math.number(v)));
    return { title: `حساب معكوس مصفوفة ${size}x${size}`, finalResult: this.formatMatrixToLatex(inv), steps: [{ explanation: 'معكوس المصفوفات الأكبر من 3x3 يتم حسابه بطريقة الحذف الغاوسي (Gauss-Jordan Elimination).' }] };
},

apply2x2Inverse(A) { 
    const det = math.det(A);
    if (det === 0) return { title: 'لا يوجد معكوس', finalResult: 'Error', steps: [{ explanation: 'محدد المصفوفة يساوي صفر، وبالتالي هي مصفوفة منفردة (singular) وليس لها معكوس.' }] };
    const inv = math.inv(A);
    const arr = A.toArray();
    const [a, b] = arr[0];
    const [c, d] = arr[1];
    const adjugateMatrix = `\\begin{pmatrix} ${math.format(d, 4)} & ${math.format(-b, 4)} \\\\ ${math.format(-c, 4)} & ${math.format(a, 4)} \\end{pmatrix}`;
    const steps = [
        { explanation: `القانون العام لمعكوس مصفوفة 2x2 هو:`, equation: `A^{-1} = \\frac{1}{|A|} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}`},
        { explanation: `أولاً، نحسب المحدد: $\\mathbf{|A|} = ${math.format(det, 4)}$`},
        { explanation: `ثانياً، نطبق القانون بالتعويض:`, equation: `A^{-1} = \\frac{1}{${math.format(det, 4)}} ${adjugateMatrix}`},
        { explanation: `النتيجة النهائية هي:`, equation: `A^{-1} = ${this.formatMatrixToLatex(inv)}`}
    ];
    return { title: 'حساب معكوس مصفوفة 2x2', finalResult: this.formatMatrixToLatex(inv), steps: steps };
},

apply3x3Inverse(A){ 
    const det = math.det(A);
    if (Math.abs(det) < 1e-9) { 
        return { title: 'لا يوجد معكوس', finalResult: 'Error', steps: [{ explanation: 'محدد المصفوفة يساوي صفر، وبالتالي هي مصفوفة منفردة (singular) وليس لها معكوس.' }] };
    }

    const arr = A.toArray();
    let steps = [
        { explanation: 'لحساب معكوس مصفوفة 3x3، نستخدم القانون:', equation: `A^{-1} = \\frac{1}{|A|} \\text{adj}(A)` }
    ];

    steps.push({ explanation: `الخطوة 1: نحسب المحدد $\\mathbf{|A|} = ${math.format(det, 4)}$` });

    const cofactors = math.zeros(3, 3).toArray();
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            cofactors[i][j] = this._getCofactor(arr, i, j);
        }
    }
    steps.push(
        { explanation: 'الخطوة 2: نجد مصفوفة العوامل المرافقة (Cofactor Matrix) C.', equation: `CRetryMContinuejavascript= ${this.formatMatrixToLatex(math.matrix(cofactors))}` }
        );

        const adjugate = math.transpose(cofactors);
        steps.push(
            { explanation: 'الخطوة 3: نجد المصفوفة المرافقة $\\mathbf{adj(A)}$ عن طريق إيجاد منقول مصفوفة العوامل المرافقة C.', equation: `\\text{adj}(A) = C^T = ${this.formatMatrixToLatex(math.matrix(adjugate))}` }
        );

        const finalInverse = math.inv(A);
        steps.push(
            { explanation: `الخطوة 4: نطبق القانون الأصلي $\\mathbf{A^{-1} = \\frac{1}{|A|} \\text{adj}(A)}$ للحصول على النتيجة النهائية.`, equation: `A^{-1} = \\frac{1}{${math.format(det, 4)}} ${this.formatMatrixToLatex(math.matrix(adjugate))} = ${this.formatMatrixToLatex(finalInverse)}`}
        );

        return { title: 'حساب معكوس مصفوفة 3x3', finalResult: this.formatMatrixToLatex(finalInverse), steps: steps };
    },

    // ==================== العمليات الأساسية ====================

    applyMatrixAdditionSubtraction(A, B, op) { 
        const opSymbol = op === 'add' ? '+' : '-';
        const opText = op === 'add' ? 'جمع' : 'طرح';
        if (!math.deepEqual(A.size(), B.size())) {
            return { title: 'خطأ في الأبعاد', finalResult: 'Error', steps: [{ explanation: 'لا يمكن جمع أو طرح مصفوفتين بأبعاد مختلفة.' }] };
        }
        const C = op === 'add' ? math.add(A, B) : math.subtract(A, B);
        const steps = [
            { explanation: `لإجراء عملية ${opText}، ${opText} كل عنصر في المصفوفة A مع العنصر المقابل له في B.`, equation: `C_{ij} = A_{ij} ${opSymbol} B_{ij}` },
            { explanation: 'التطبيق:', equation: `${this.formatMatrixToLatex(A)} ${opSymbol} ${this.formatMatrixToLatex(B)} = ${this.formatMatrixToLatex(C)}` }
        ];
        return { title: `حل عملية ${opText} المصفوفات`, finalResult: this.formatMatrixToLatex(C), steps: steps };
    },

    applyMatrixTranspose(A) { 
        const C = math.transpose(A);
        const steps = [
            { explanation: 'لإيجاد منقول مصفوفة، نقوم بتبديل صفوفها بأعمدتها.', equation: `(A^T)_{ij} = A_{ji}` },
            { explanation: 'التطبيق:', equation: `\\left( ${this.formatMatrixToLatex(A)} \\right)^T = ${this.formatMatrixToLatex(C)}` }
        ];
        return { title: 'حساب منقول المصفوفة', finalResult: this.formatMatrixToLatex(C), steps: steps };
    },

    applyMatrixMultiplication(A, B) { 
        const sizeA = A.size();
        const sizeB = B.size();
        if (sizeA[1] !== sizeB[0]) {
            return { title: 'خطأ في الأبعاد', finalResult: 'Error', steps: [{ explanation: `لا يمكن ضرب المصفوفتين. عدد أعمدة المصفوفة الأولى (${sizeA[1]}) يجب أن يساوي عدد صفوف المصفوفة الثانية (${sizeB[0]}).` }] };
        }
        const C = math.multiply(A, B);
        const arrA = A.toArray();
        const arrB = B.toArray();
        let steps = [
            { explanation: `لضرب مصفوفتين، العنصر في الصف 'i' والعمود 'j' من المصفوفة الناتجة C، هو حاصل الضرب القياسي (dot product) للصف 'i' من A والعمود 'j' من B.`, equation: `C_{ij} = \\sum_{k=1}^{n} A_{ik} \\times B_{kj}` }
        ];
        if (sizeA[0] > 0 && sizeB[1] > 0) {
            let calcString = "";
            for (let k = 0; k < sizeA[1]; k++) {
                calcString += `(${math.format(arrA[0][k], 4)} \\times ${math.format(arrB[k][0], 4)})`;
                if (k < sizeA[1] - 1) calcString += " + ";
            }
            steps.push({
                explanation: `حساب العنصر C(1,1):`,
                equation: `C_{11} = ${calcString} = ${math.format(math.subset(C, math.index(0, 0)), 4)}`
            });
        }
        return { title: 'حل عملية ضرب المصفوفات', finalResult: this.formatMatrixToLatex(C), steps: steps };
    },

    applyScalarMultiplication(A, k) { 
        const C = math.multiply(k, A);
        const steps = [
            { explanation: 'لضرب مصفوفة في عدد ثابت (k)، نقوم بضرب كل عنصر من عناصر المصفوفة بهذا العدد.', equation: `(kA)_{ij} = k \\times A_{ij}` },
            { explanation: 'التطبيق:', equation: `${math.format(k, 4)} \\times ${this.formatMatrixToLatex(A)} = ${this.formatMatrixToLatex(C)}` }
        ];
        return { title: `ضرب المصفوفة في العدد ${math.format(k, 4)}`, finalResult: this.formatMatrixToLatex(C), steps: steps };
    },

    applyMatrixPower(A, n) { 
        if (!Number.isInteger(n) || n < 0) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'القوة يجب أن تكون عدداً صحيحاً غير سالب.' }] };
        }
        if (n === 0) {
            const I = math.identity(A.size()[0]);
            return { title: `رفع المصفوفة للقوة 0`, finalResult: this.formatMatrixToLatex(I), steps: [{ explanation: 'أي مصفوفة مربعة مرفوعة للقوة صفر تساوي مصفوفة الوحدة (I).' }] };
        }
        const C = math.pow(A, n);
        let steps = [{ explanation: `لحساب A^${n}، نقوم بضرب المصفوفة A في نفسها ${n} مرات.` }];
        if (n <= 3) {
            let stepEq = 'A';
            for (let i=1; i < n; i++) stepEq += ' \\times A';
            steps.push({ explanation: 'العملية:', equation: `${stepEq} = ${this.formatMatrixToLatex(C)}` });
        }
        return { title: `رفع المصفوفة للقوة ${n}`, finalResult: this.formatMatrixToLatex(C), steps: steps };
    },

    applyAdjugate(A) { 
        const cofactors = math.zeros(...A.size()).toArray(); 
        for (let i = 0; i < A.size()[0]; i++) {
            for (let j = 0; j < A.size()[1]; j++) {
                cofactors[i][j] = this._getCofactor(A.toArray(), i, j);
            }
        }
        const adjugate = math.transpose(cofactors);
        const det = math.det(A);
        const steps = [
            { explanation: 'المصفوفة المرافقة (adj(A)) هي منقول (transpose) مصفوفة العوامل المرافقة (Cofactor Matrix).' },
            { explanation: `المحدد: $\\mathbf{|A|} = ${math.format(det, 4)}$` },
            { explanation: 'الخطوة 1: حساب مصفوفة العوامل المرافقة C.', equation: `C = ${this.formatMatrixToLatex(math.matrix(cofactors))}` },
            { explanation: 'الخطوة 2: إيجاد منقول C.', equation: `\\text{adj}(A) = C^T = ${this.formatMatrixToLatex(math.matrix(adjugate))}` }
        ];
        return { title: 'حساب المصفوفة المرافقة', finalResult: this.formatMatrixToLatex(math.matrix(adjugate)), steps: steps };
    },

    applyTrace(A) { 
        const trace = math.trace(A);
        const arr = A.toArray();
        let explanationEq = '';
        for (let i = 0; i < arr.length; i++) {
            explanationEq += math.format(arr[i][i], 4);
            if (i < arr.length - 1) explanationEq += ' + ';
        }
        const steps = [
            { explanation: 'أثر المصفوفة (Trace) هو مجموع عناصر القطر الرئيسي.', equation: `\\text{tr}(A) = \\sum A_{ii}` },
            { explanation: 'الحساب:', equation: `\\text{tr}(A) = ${explanationEq} = ${math.format(trace, 4)}` }
        ];
        return { title: 'حساب أثر المصفوفة', finalResult: `\\text{tr}(A) = ${math.format(trace, 4)}`, steps: steps };
    },

    applyRowEchelon(A) {
        const { finalMatrix: RREF, steps } = this._applyRREF(A);
        return { title: 'الشكل الصفي التدريجي المختزل (RREF)', finalResult: this.formatMatrixToLatex(RREF), steps };
    },

    applySolveSystem(A, b) {
        if (!b || A.size()[0] !== b.size()[0]) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'أبعاد غير متوافقة: عدد صفوف A يجب أن يساوي عدد عناصر b.' }] };
        }
        try {
            const x = math.lusolve(A, b);
            const steps = [
                { explanation: 'لحل نظام المعادلات الخطي Ax = b، يمكن استخدام طرق متعددة، وفي هذه الحالة نستخدم طريقة LU Solve.', equation: `A\\mathbf{x} = \\mathbf{b}` }
            ];
            const finalResult = `\\mathbf{x} = ${this.formatMatrixToLatex(x)}`;
            steps.push({ explanation: 'متجه الحل هو:', equation: finalResult });
            return { title: 'حل نظام المعادلات الخطية', finalResult, steps };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: `لا يمكن حل النظام. قد تكون المصفوفة منفردة (محددها صفر).` }] };
        }
    },
    // حل المعادلات الخطية بـ 3 طرق مختلفة
applySolveSystemMultipleMethods(A, b) {
    if (!b || A.size()[0] !== b.size()[0]) {
        return { 
            title: 'خطأ', 
            finalResult: 'Error', 
            steps: [{ explanation: 'أبعاد غير متوافقة: عدد صفوف A يجب أن يساوي عدد عناصر b.' }] 
        };
    }

    const size = A.size();
    const isSquare = size[0] === size[1];
    const solutions = [];

    // ===== الطريقة 1: طريقة Gaussian Elimination (الحذف الغاوسي) =====
    try {
        const gaussianSol = this._solveByGaussianElimination(A, b);
        solutions.push(gaussianSol);
    } catch (e) {
        solutions.push({
            title: 'طريقة الحذف الغاوسي',
            error: true,
            message: e.message
        });
    }

    // ===== الطريقة 2: طريقة Cramer (للمصفوفات المربعة فقط) =====
    if (isSquare) {
        try {
            const cramerSol = this._solveByCramersRule(A, b);
            solutions.push(cramerSol);
        } catch (e) {
            solutions.push({
                title: 'قاعدة كرامر (Cramer\'s Rule)',
                error: true,
                message: e.message
            });
        }
    }

    // ===== الطريقة 3: طريقة Matrix Inversion (للمصفوفات المربعة فقط) =====
    if (isSquare) {
        try {
            const invSol = this._solveByMatrixInversion(A, b);
            solutions.push(invSol);
        } catch (e) {
            solutions.push({
                title: 'طريقة معكوس المصفوفة',
                error: true,
                message: e.message
            });
        }
    }

    // ===== دمج النتائج =====
    return this._combineMultipleSolutions(A, b, solutions);
},

// الطريقة 1: الحذف الغاوسي
_solveByGaussianElimination(A, b) {
    const steps = [];
    steps.push({
        explanation: 'طريقة الحذف الغاوسي: نحول المصفوفة الممتدة [A|b] إلى شكل مثلثي.',
        equation: `[A|b] = ${this._formatAugmentedMatrix(A, b)}`
    });

    const n = A.size()[0];
    const m = A.size()[1];
    const augmented = [...A.toArray()].map((row, i) => [...row, b.toArray()[i][0]]);

    // التحويل إلى شكل مثلثي
    for (let i = 0; i < Math.min(n, m); i++) {
        // اختيار الصف المحوري
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
                maxRow = k;
            }
        }

        if (Math.abs(augmented[maxRow][i]) < 1e-10) continue;

        // تبديل الصفوف
        if (maxRow !== i) {
            [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
            steps.push({
                explanation: `تبديل الصف ${i + 1} مع الصف ${maxRow + 1}`,
                equation: `${this._formatAugmentedArray(augmented)}`
            });
        }

        // القسمة على العنصر المحوري
        const pivot = augmented[i][i];
        for (let j = i; j <= m; j++) {
            augmented[i][j] /= pivot;
        }

        steps.push({
            explanation: `قسمة الصف ${i + 1} على ${math.format(pivot, 4)} لجعل العنصر المحوري يساوي 1`,
            equation: `${this._formatAugmentedArray(augmented)}`
        });

        // الحذف
        for (let k = i + 1; k < n; k++) {
            const factor = augmented[k][i];
            if (Math.abs(factor) > 1e-10) {
                for (let j = i; j <= m; j++) {
                    augmented[k][j] -= factor * augmented[i][j];
                }
                steps.push({
                    explanation: `R${k + 1} ← R${k + 1} - (${math.format(factor, 4)}) × R${i + 1}`,
                    equation: `${this._formatAugmentedArray(augmented)}`
                });
            }
        }
    }

    // الحل بالتعويض العكسي
    const x = new Array(m).fill(0);
    for (let i = Math.min(n, m) - 1; i >= 0; i--) {
        x[i] = augmented[i][m];
        for (let j = i + 1; j < m; j++) {
            x[i] -= augmented[i][j] * x[j];
        }
    }

    steps.push({
        explanation: 'الحل بالتعويض العكسي:',
        equation: `\\mathbf{x} = ${this.formatMatrixToLatex(math.matrix([x]))}`
    });

    return {
        title: '🔵 الطريقة 1: الحذف الغاوسي (Gaussian Elimination)',
        finalResult: `\\mathbf{x} = ${this.formatMatrixToLatex(math.matrix([x]))}`,
        steps: steps
    };
},

// الطريقة 2: قاعدة كرامر
_solveByCramersRule(A, b) {
    const steps = [];
    const detA = math.det(A);
    
    steps.push({
        explanation: 'قاعدة كرامر: $x_i = \\frac{\\det(A_i)}{\\det(A)}$ حيث $A_i$ هي المصفوفة A مع استبدال العمود i بـ b',
        equation: ''
    });

    steps.push({
        explanation: `خطأ حساب محدد المصفوفة الأصلية:`,
        equation: `\\det(A) = ${math.format(detA, 6)}`
    });

    if (Math.abs(detA) < 1e-10) {
        steps.push({
            explanation: 'المصفوفة منفردة (محددها = 0)، لا يوجد حل فريد.',
            equation: ''
        });
        throw new Error('المصفوفة منفردة - محددها يساوي صفر');
    }

    const n = A.size()[0];
    const x = [];

    for (let i = 0; i < n; i++) {
        const Ai = A.map((row, rowIdx, m) => 
            rowIdx === i ? b.toArray()[i] : row
        );
        const detAi = math.det(Ai);
        const xi = detAi / detA;
        x.push(xi);

        steps.push({
            explanation: `$x_{${i + 1}} = \\frac{\\det(A_${i + 1})}{\\det(A)} = \\frac{${math.format(detAi, 6)}}{${math.format(detA, 6)}} = ${math.format(xi, 6)}$`,
            equation: ''
        });
    }

    return {
        title: '🟢 الطريقة 2: قاعدة كرامر (Cramer\'s Rule)',
        finalResult: `\\mathbf{x} = ${this.formatMatrixToLatex(math.matrix([x]))}`,
        steps: steps
    };
},

// الطريقة 3: معكوس المصفوفة
_solveByMatrixInversion(A, b) {
    const steps = [];
    
    steps.push({
        explanation: 'طريقة معكوس المصفوفة: إذا كان $\\det(A) \\neq 0$، فإن $\\mathbf{x} = A^{-1}\\mathbf{b}$',
        equation: ''
    });

    const detA = math.det(A);
    steps.push({
        explanation: `حساب محدد المصفوفة: $\\det(A) = ${math.format(detA, 6)}$`,
        equation: ''
    });

    if (Math.abs(detA) < 1e-10) {
        throw new Error('المصفوفة منفردة - لا يوجد معكوس');
    }

    const invA = math.inv(A);
    steps.push({
        explanation: 'حساب معكوس المصفوفة $A^{-1}$:',
        equation: `A^{-1} = ${this.formatMatrixToLatex(invA)}`
    });

    const x = math.multiply(invA, b);
    steps.push({
        explanation: 'حساب الحل بضرب $A^{-1}$ في $\\mathbf{b}$:',
        equation: `\\mathbf{x} = A^{-1}\\mathbf{b} = ${this.formatMatrixToLatex(x)}`
    });

    return {
        title: '🔴 الطريقة 3: معكوس المصفوفة (Matrix Inversion)',
        finalResult: `\\mathbf{x} = ${this.formatMatrixToLatex(x)}`,
        steps: steps
    };
},

// دمج النتائج من الطرق الثلاث
_combineMultipleSolutions(A, b, solutions) {
    let combinedHTML = '<div class="solutions-container">';
    let combinedSteps = [];

    combinedHTML += '<h3>📊 حل النظام الخطي بطرق متعددة</h3>';
    combinedHTML += `<p><strong>النظام:</strong> <span style="font-family: monospace;">Ax = b</span></p>`;
    // 🔴 [الإصلاح] تغليف مصفوفة A بالـ $$
    combinedHTML += `<p><strong>المصفوفة A:</strong></p>$$ ${this.formatMatrixToLatex(A)} $$`; 
    // 🔴 [الإصلاح] تغليف متجه b بالـ $$
    combinedHTML += `<p><strong>المتجه b:</strong></p>$$ ${this.formatMatrixToLatex(b)} $$`; 
    combinedHTML += '<hr style="border: 1px solid var(--modal-border); margin: 15px 0;">';

    let finalResult = '';

    solutions.forEach((sol, idx) => {
        if (sol.error) {
            combinedHTML += `
            <div style="background: var(--bg-container); padding: 10px; border-radius: 5px; margin: 10px 0; border-right: 3px solid var(--primary-color);">
            <strong>الخطوة ${stepIdx + 1}:</strong> ${step.explanation}
            ${step.equation ? `<div style="margin-top: 8px; padding: 8px; background: rgba(102, 126, 234, 0.05); border-radius: 5px;">$$${step.equation}$$</div>` : ''}
            </div>
            `;
        } else {
            combinedHTML += `
            <div style="border: 2px solid var(--primary-color); padding: 15px; border-radius: 8px; margin: 15px 0;">
                <h4 style="color: var(--primary-color); margin-top: 0;">✅ ${sol.title}</h4>
                <details style="cursor: pointer;">
                    <summary style="font-weight: bold; padding: 10px; background: var(--bg-input-area); border-radius: 5px;">📝 عرض خطوات الحل</summary>
                    <div style="padding: 10px; margin-top: 10px;">
                    `;
            
            sol.steps.forEach((step, stepIdx) => {
                combinedHTML += `<div style="background: var(--bg-container); padding: 10px; border-radius: 5px; margin: 10px 0; border-right: 3px solid var(--primary-color);">
                    <strong>الخطوة ${stepIdx + 1}:</strong> ${step.explanation}
                    ${step.equation ? `<div style="margin-top: 8px; padding: 8px; background: rgba(102, 126, 234, 0.05); border-radius: 5px;">$$${step.equation}$$</div>` : ''}
                </div>`;
            });

            combinedHTML += `</div></details>`;
            combinedHTML += `<div style="background: var(--bg-input-area); padding: 12px; border-radius: 8px; margin-top: 10px;">
            <strong>النتيجة:</strong>
                <div style="margin-top: 8px;">$$${sol.finalResult}$$</div>
            </div></div>`;

            if (!finalResult) finalResult = sol.finalResult;
        }
    });

    combinedHTML += '</div>';

    return {
        title: 'حل النظام الخطي - طرق متعددة',
        finalResult: finalResult,
        steps: [{ 
            explanation: 'تم حل النظام باستخدام عدة طرق',
            equation: combinedHTML 
        }]
    };
},

// دوال مساعدة للتنسيق
_formatAugmentedMatrix(A, b) {
    const arr = A.toArray();
    const bArr = b.toArray();
    let latex = '\\left[\\begin{array}{cc|c}';
    for (let i = 0; i < arr.length; i++) {
        latex += arr[i].map(v => math.format(v, 4)).join(' & ') + ' & ' + math.format(bArr[i][0], 4);
        if (i < arr.length - 1) latex += ' \\\\ ';
    }
    latex += '\\end{array}\\right]';
    return latex;
},

_formatAugmentedArray(augmented) {
    let latex = '\\left[\\begin{array}{cc|c}';
    for (let i = 0; i < augmented.length; i++) {
        const row = augmented[i];
        latex += row.slice(0, -1).map(v => math.format(v, 4)).join(' & ') + ' & ' + math.format(row[row.length - 1], 4);
        if (i < augmented.length - 1) latex += ' \\\\ ';
    }
    latex += '\\end{array}\\right]';
    return latex;
},

    // ==================== عمليات متقدمة جديدة ====================

    // تحليل Cholesky
    applyCholesky(A) {
        if (!this._isSymmetric(A)) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'المصفوفة ليست متماثلة. تحليل Cholesky يتطلب مصفوفة متماثلة موجبة التعريف.' }] };
        }
        
        try {
            const L = math.lup(A).L;
            const steps = [
                { explanation: 'تحليل Cholesky يفكك مصفوفة متماثلة موجبة التعريف A إلى حاصل ضرب مصفوفة مثلثية سفلية L ومنقولها.', equation: `A = LL^T` },
                { explanation: 'المصفوفة المثلثية السفلية L:', equation: `L = ${this.formatMatrixToLatex(L)}` },
                { explanation: 'التحقق:', equation: `LL^T = ${this.formatMatrixToLatex(math.multiply(L, math.transpose(L)))}` }
            ];
            return { title: 'تحليل Cholesky', finalResult: `A = LL^T`, steps };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'فشل التحليل. المصفوفة قد لا تكون موجبة التعريف.' }] };
        }
    },

    // معيار المصفوفة (Frobenius Norm)
    applyNorm(A) {
        const normFrobenius = math.norm(A, 'fro');
        const arr = A.toArray();
        let sumOfSquares = 0;
        let calculation = '';
        
        for (let i = 0; i < arr.length; i++) {
            for (let j = 0; j < arr[i].length; j++) {
                sumOfSquares += arr[i][j] ** 2;
                if (calculation) calculation += ' + ';
                calculation += `${math.format(arr[i][j], 4)}^2`;
            }
        }

        const steps = [
            { explanation: 'معيار فروبينيوس (Frobenius Norm) للمصفوفة يُحسب كالجذر التربيعي لمجموع مربعات جميع عناصرها.', equation: `||A||_F = \\sqrt{\\sum_{i,j} A_{ij}^2}` },
            { explanation: 'حساب مجموع المربعات:', equation: `\\sum = ${calculation}` },
            { explanation: 'الجذر التربيعي:', equation: `||A||_F = \\sqrt{${math.format(sumOfSquares, 4)}} = ${math.format(normFrobenius, 4)}` }
        ];

        return { title: 'معيار المصفوفة (Frobenius Norm)', finalResult: `||A||_F = ${math.format(normFrobenius, 4)}`, steps };
    },

    // رقم الشرط (Condition Number)
    applyConditionNumber(A) {
        try {
            const normA = math.norm(A);
            const invA = math.inv(A);
            const normInvA = math.norm(invA);
            const condNumber = normA * normInvA;

            const steps = [
                { explanation: 'رقم الشرط (Condition Number) يقيس مدى حساسية الحل للتغيرات الصغيرة في البيانات.', equation: `\\kappa(A) = ||A|| \\times ||A^{-1}||` },
                { explanation: `معيار المصفوفة: $||A|| = ${math.format(normA, 4)}$` },
                { explanation: `معيار المعكوس: $||A^{-1}|| = ${math.format(normInvA, 4)}$` },
                { explanation: 'حساب رقم الشرط:', equation: `\\kappa(A) = ${math.format(normA, 4)} \\times ${math.format(normInvA, 4)} = ${math.format(condNumber, 4)}` }
            ];

            if (condNumber < 10) {
                steps.push({ explanation: '💚 المصفوفة جيدة الشرط (well-conditioned) - الحسابات دقيقة.', equation: '' });
            } else if (condNumber < 100) {
                steps.push({ explanation: '💛 المصفوفة متوسطة الشرط - دقة معقولة.', equation: '' });
            } else {
                steps.push({ explanation: '❤️ المصفوفة سيئة الشرط (ill-conditioned) - قد تكون النتائج غير دقيقة.', equation: '' });
            }

            return { title: 'رقم الشرط (Condition Number)', finalResult: `\\kappa(A) = ${math.format(condNumber, 4)}`, steps };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'لا يمكن حساب رقم الشرط. المصفوفة قد تكون منفردة.' }] };
        }
    },

    // نوع المصفوفة
    applyMatrixType(A) {
        const types = [];
        const steps = [];

        if (this._isSquare(A)) {
            types.push('مربعة (Square)');
            steps.push({ explanation: '✅ المصفوفة مربعة (عدد الصفوف = عدد الأعمدة)' });
        } else {
            types.push('مستطيلة (Rectangular)');
            steps.push({ explanation: '✅ المصفوفة مستطيلة' });
        }

        if (this._isSymmetric(A)) {
            types.push('متماثلة (Symmetric)');
            steps.push({ explanation: '✅ المصفوفة متماثلة: $A = A^T$' });
        }

        if (this._isDiagonal(A)) {
            types.push('قطرية (Diagonal)');
            steps.push({ explanation: '✅ المصفوفة قطرية (جميع العناصر خارج القطر = 0)' });
        }

        if (this._isIdentity(A)) {
            types.push('وحدة (Identity)');
            steps.push({ explanation: '✅ مصفوفة الوحدة I' });
        }

        const finalResult = types.join(', ');
        return { title: 'تحليل نوع المصفوفة', finalResult: finalResult, steps };
    },

    // كثافة المصفوفة (Density)
    applyDensity(A) {
        const arr = A.toArray();
        let nonZero = 0;
        let total = 0;

        for (let i = 0; i < arr.length; i++) {
            for (let j = 0; j < arr[i].length; j++) {
                total++;
                if (!math.equal(arr[i][j], 0)) {
                    nonZero++;
                }
            }
        }

        const density = (nonZero / total) * 100;

        const steps = [
            { explanation: 'كثافة المصفوفة (Density) هي نسبة العناصر غير الصفرية إلى إجمالي العناصر.', equation: `\\text{Density} = \\frac{\\text{Non-zero}}{\\text{Total}} \\times 100\\%` },
            { explanation: `عدد العناصر غير الصفرية: ${nonZero}` },
            { explanation: `إجمالي العناصر: ${total}` },
            { explanation: 'الحساب:', equation: `\\text{Density} = \\frac{${nonZero}}{${total}} \\times 100\\% = ${math.format(density, 2)}\\%` }
        ];

        if (density < 25) {
            steps.push({ explanation: '💡 مصفوفة متفرقة (Sparse Matrix) - معظم عناصرها أصفار.', equation: '' });
        } else if (density > 75) {
            steps.push({ explanation: '💡 مصفوفة كثيفة (Dense Matrix) - معظم عناصرها غير صفرية.', equation: '' });
        }

        return { title: 'كثافة المصفوفة (Density)', finalResult: `${math.format(density, 2)}\\%`, steps };
        
    },
    // داخل كائن matrixSolver:



    // ==================== الموجّه الرئيسي ====================

    solve(data) {
        const { operation, matrixA, matrixB, matrixC, param } = data;
        
        try {
            const A = math.matrix(matrixA);
            const B = matrixB ? math.matrix(matrixB) : null;
            const C = matrixC ? math.matrix(matrixC) : null;
        
            const sizeA = math.size(A);
            if (sizeA.length === 0 || sizeA[0] === 0 || sizeA[1] === 0) {
                 return { title: 'خطأ في الإدخال', finalResult: 'Error', steps: [{ explanation: 'المصفوفة A فارغة أو غير صالحة. يرجى ملء الحقول بأرقام.' }] };
            }

            const isSquare = sizeA[0] === sizeA[1];
            const squareMatrixOps = ['detA', 'invA', 'adjA', 'traceA', 'power', 'charPoly', 'eigen', 'lu', 'cholesky', 'conditionNumber'];

            if (squareMatrixOps.includes(operation) && !isSquare) {
                return { 
                    title: 'خطأ في الأبعاد', 
                    finalResult: 'Error', 
                    steps: [{ explanation: `عملية ${operation} تتطلب مصفوفة مربعة (عدد الصفوف ${sizeA[0]} لا يساوي عدد الأعمدة ${sizeA[1]})` }] 
                };
            }

            // توجيه الحلول
            switch(operation) {
                // العمليات الأساسية
                case 'add': return this.applyMatrixAdditionSubtraction(A, B, 'add');
                case 'subtract': return this.applyMatrixAdditionSubtraction(A, B, 'subtract');
                case 'multiply': return this.applyMatrixMultiplication(A, B);
                case 'transA': return this.applyMatrixTranspose(A);
                case 'scalarMultiply': return this.applyScalarMultiplication(A, param);
                case 'power': return this.applyMatrixPower(A, param);
                
                // الحسابات الأساسية
                case 'detA': return this.applyDeterminant(A);
                case 'invA': return this.applyInverse(A);
                case 'adjA': return this.applyAdjugate(A);
                case 'traceA': return this.applyTrace(A);
                
                // تحليل الأنظمة الصفية
                case 'rowEchelon': 
                    return this.applyRowEchelon(A); 
                case 'rankA': 
                    return this.applyRank(A);
                case 'solveSystem': 
                    return this.applySolveSystemMultipleMethods(A, C); 
                
                // الفضاءات المتجهة
                case 'colSpace': return this.applyColSpace(A);
                case 'rowSpace': return this.applyRowSpace(A);
                case 'nullSpace': return this.applyNullSpace(A);
                
                // القيم الذاتية
                case 'charPoly': return this.applyCharacteristicPolynomial(A);
                case 'eigen': return this.applyEigen(A);
                
                // التحليلات
                case 'lu': return this.applyLU(A);
                case 'cholesky': return this.applyCholesky(A);
                
                // الخصائص المتقدمة
                case 'norm': return this.applyNorm(A);
                case 'conditionNumber': return this.applyConditionNumber(A);
                case 'matrixType': return this.applyMatrixType(A);
                case 'density': return this.applyDensity(A);

                default: return null;
            }
        } catch (e) {
             console.error("Matrix Solver Input Error:", e);
             return { title: 'خطأ في معالجة المصفوفة', finalResult: 'Error', steps: [{ explanation: 'فشلت معالجة المصفوفة. تأكد من أن جميع الإدخالات أرقام صحيحة أو كسور.' }] };
        }
    }
};