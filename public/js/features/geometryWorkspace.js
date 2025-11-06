// ==================== GEOMETRY WORKSPACE v4.0 - PROFESSIONAL EDITION ====================
export const GeometryWorkspace = {
    state: {
        activeTool: 'select',
        scene: { 
            points: {}, 
            objects: [], // Array of {id, type, points, props}
            values: {} 
        },
        isDragging: false,
        selectedPoint: null,
        selectedObject: null,
        tempPoints: [],
        mousePos: { x: 0, y: 0 },
        canvas: { width: 800, height: 600, scale: 20 }, // مقياس: 1 وحدة = 20 بكسل
    },
    dom: {},
    
    init() {
        this.dom.modal = document.getElementById('geometry-workspace-modal');
        this.dom.canvas = document.getElementById('geometry-canvas');
        this.dom.toolbar = this.dom.modal.querySelector('.workspace-toolbar');
        this.dom.inspector = document.getElementById('geo-inspector-content');
        
        this.ctx = this.dom.canvas.getContext('2d');
        
        // Mouse Events
        this.dom.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.dom.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.dom.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.dom.canvas.addEventListener('mouseout', () => { 
            this.state.isDragging = false; 
            this.drawScene(); 
        });

        // Touch Events
        this.dom.canvas.addEventListener('touchstart', (e) => this.handleMouseDown(e), { passive: false });
        this.dom.canvas.addEventListener('touchmove', (e) => this.handleMouseMove(e), { passive: false });
        this.dom.canvas.addEventListener('touchend', (e) => this.handleMouseUp(e));

        // Buttons
        document.getElementById('solve-geometry-btn').addEventListener('click', () => this.solve());
        
        // Toolbar
        this.dom.toolbar.addEventListener('click', (e) => {
            const btn = e.target.closest('.tool-btn');
            if (btn) this.setActiveTool(btn.dataset.tool);
        });

        window.addEventListener('resize', () => this.resizeCanvas());
    },

    open() {
        this.reset();
        this.dom.modal.style.display = 'flex';
        setTimeout(() => this.resizeCanvas(), 50); 
    },

    reset() {
        this.state.scene = { points: {}, objects: [], values: {} };
        this.state.isDragging = false;
        this.state.selectedPoint = null;
        this.state.selectedObject = null;
        this.state.tempPoints = [];
        this.setActiveTool('select');
        this.drawScene();
        this.updateInspector();
    },

    resizeCanvas() { 
        const container = this.dom.canvas.parentElement;
        if (!container) return;
        
        const w = Math.min(container.clientWidth - 20, 1200);
        const h = Math.min(container.clientHeight - 20, 800);
        
        this.dom.canvas.width = w;
        this.dom.canvas.height = h;
        this.state.canvas.width = w;
        this.state.canvas.height = h;
        
        this.drawScene();
    },

    setActiveTool(toolName) { 
        this.state.activeTool = toolName;
        this.dom.toolbar.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === toolName);
        });
        this.state.tempPoints = [];
        this.drawScene();
    },

    _getCanvasPos(e) {
        e.preventDefault();
        const rect = this.dom.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: clientX - rect.left, y: clientY - rect.top };
    },

    handleMouseDown(e) {
        const pos = this._getCanvasPos(e);
        const snappedPoint = this.getClosestPoint(pos, 15);

        if (this.state.activeTool === 'select') {
            if (snappedPoint) {
                this.state.isDragging = true;
                this.state.selectedPoint = snappedPoint.name;
            } else {
                // التحقق من النقر على شكل
                const clickedObj = this.getObjectAtPosition(pos);
                if (clickedObj) {
                    this.state.selectedObject = clickedObj.id;
                    this.updateInspector();
                }
            }
        } else if (this.state.activeTool === 'delete') {
            if (snappedPoint) {
                this.deletePoint(snappedPoint.name);
            } else {
                const clickedObj = this.getObjectAtPosition(pos);
                if (clickedObj) this.deleteObject(clickedObj.id);
            }
        } else {
            this.handleToolClick(snappedPoint || pos);
        }
    },

    handleMouseMove(e) {
        const pos = this._getCanvasPos(e);
        this.state.mousePos = pos;

        if (this.state.isDragging && this.state.selectedPoint) {
            this.state.scene.points[this.state.selectedPoint] = pos;
        }
        this.drawScene();
    },

    handleMouseUp(e) {
        this.state.isDragging = false;
        this.state.selectedPoint = null;
        this.updateInspector();
    },

    handleToolClick(point) {
        if (this.state.activeTool === 'point') {
            this.addPoint(point.x, point.y);
            return;
        }

        this.state.tempPoints.push(point);
        const requiredPoints = {
            line: 2, triangle: 3, rectangle: 2, circle: 2, 
            cone: 2, ellipse: 3, polygon: 4
        };

        if (this.state.tempPoints.length === requiredPoints[this.state.activeTool]) {
            this.createObject(this.state.activeTool, [...this.state.tempPoints]);
            this.state.tempPoints = [];
        }
    },
    
    createObject(type, points) {
        const pointNames = this._ensurePointsExist(points);
        const obj = {
            id: `${type}-${Date.now()}`,
            type: type,
            points: pointNames,
            props: this._generateDefaultProps(type, points)
        };
        this.state.scene.objects.push(obj);
        this.state.selectedObject = obj.id;
        this.updateInspector();
        this.drawScene();
    },

    _generateDefaultProps(type, points) {
        const props = {};
        const scale = this.state.canvas.scale;
        
        if (type === 'triangle') {
            props.sides = {
                a: this._getDistance(points[1], points[2]) / scale,
                b: this._getDistance(points[0], points[2]) / scale,
                c: this._getDistance(points[0], points[1]) / scale
            };
            props.angles = {
                A: this._calculateAngle(points[1], points[0], points[2]),
                B: this._calculateAngle(points[0], points[1], points[2]),
                C: this._calculateAngle(points[0], points[2], points[1])
            };
        } else if (type === 'rectangle' || type === 'cone') {
            props.width = Math.abs(points[0].x - points[1].x) / scale;
            props.height = Math.abs(points[0].y - points[1].y) / scale;
        } else if (type === 'circle') {
            props.radius = this._getDistance(points[0], points[1]) / scale;
        } else if (type === 'ellipse') {
            props.radiusX = Math.abs(points[0].x - points[1].x) / scale;
            props.radiusY = Math.abs(points[0].y - points[2].y) / scale;
        }
        
        return props;
    },
    
    getClosestPoint(target, radius) {
        let closest = null;
        let minDistance = radius;
        for (const name in this.state.scene.points) {
            const point = this.state.scene.points[name];
            const distance = this._getDistance(point, target);
            if (distance < minDistance) {
                minDistance = distance;
                closest = { name, ...point };
            }
        }
        return closest;
    },

    getObjectAtPosition(pos) {
        // البحث عكسياً لإعطاء الأولوية للأشكال الأحدث
        for (let i = this.state.scene.objects.length - 1; i >= 0; i--) {
            const obj = this.state.scene.objects[i];
            if (this._isPointInObject(pos, obj)) return obj;
        }
        return null;
    },

    _isPointInObject(pos, obj) {
        const points = obj.points.map(n => this.state.scene.points[n]);
        if (!points.every(p => p)) return false;

        if (obj.type === 'triangle') {
            return this._isPointInTriangle(pos, points[0], points[1], points[2]);
        } else if (obj.type === 'rectangle') {
            const [p1, p2] = points;
            return pos.x >= Math.min(p1.x, p2.x) && pos.x <= Math.max(p1.x, p2.x) &&
                   pos.y >= Math.min(p1.y, p2.y) && pos.y <= Math.max(p1.y, p2.y);
        } else if (obj.type === 'circle') {
            const dist = this._getDistance(pos, points[0]);
            const radius = this._getDistance(points[0], points[1]);
            return dist <= radius;
        }
        return false;
    },

    _isPointInTriangle(p, p0, p1, p2) {
        const area = 0.5 * (-p1.y * p2.x + p0.y * (-p1.x + p2.x) + p0.x * (p1.y - p2.y) + p1.x * p2.y);
        const s = 1 / (2 * area) * (p0.y * p2.x - p0.x * p2.y + (p2.y - p0.y) * p.x + (p0.x - p2.x) * p.y);
        const t = 1 / (2 * area) * (p0.x * p1.y - p0.y * p1.x + (p0.y - p1.y) * p.x + (p1.x - p0.x) * p.y);
        return s > 0 && t > 0 && (1 - s - t) > 0;
    },

    getNextPointName() {
        const existingNames = Object.keys(this.state.scene.points);
        for (let i = 65; i < 91; i++) {
            const name = String.fromCharCode(i);
            if (!existingNames.includes(name)) return name;
        }
        return `P${existingNames.length}`;
    },

    addPoint(x, y) {
        const name = this.getNextPointName();
        this.state.scene.points[name] = { x, y };
        this.drawScene();
        return name;
    },

    deletePoint(pointName) {
        delete this.state.scene.points[pointName];
        this.state.scene.objects = this.state.scene.objects.filter(
            obj => !obj.points.includes(pointName)
        );
        this.updateInspector();
        this.drawScene();
    },

    deleteObject(objectId) {
        this.state.scene.objects = this.state.scene.objects.filter(obj => obj.id !== objectId);
        if (this.state.selectedObject === objectId) {
            this.state.selectedObject = null;
        }
        this.updateInspector();
        this.drawScene();
    },

    _ensurePointsExist(points) {
        return points.map(p => {
            if (p.name) return p.name; // إذا كانت نقطة موجودة
            const existing = Object.entries(this.state.scene.points)
                .find(([name, pos]) => Math.abs(pos.x - p.x) < 5 && Math.abs(pos.y - p.y) < 5);
            return existing ? existing[0] : this.addPoint(p.x, p.y);
        });
    },
    
    // ==================== DRAWING ENGINE ====================
    drawScene() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const { points, objects } = this.state.scene;
        
        ctx.clearRect(0, 0, this.dom.canvas.width, this.dom.canvas.height);
        this._drawGridBackground();
        
        // 1. رسم المعاينة المباشرة
        this._drawLivePreview();

        // 2. رسم الأشكال المكتملة
        objects.forEach(obj => this._drawObject(obj));
        
        // 3. رسم النقاط
        for (const name in points) {
            this._drawPoint(name, points[name]);
        }
    },

    _drawLivePreview() {
        if (this.state.tempPoints.length === 0) return;
        
        const ctx = this.ctx;
        const points = this.state.tempPoints;
        const currentPos = this.state.mousePos;
        
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);

        if (['line', 'triangle', 'polygon'].includes(this.state.activeTool)) {
            ctx.moveTo(points[0].x, points[0].y);
            points.forEach(p => ctx.lineTo(p.x, p.y));
            ctx.lineTo(currentPos.x, currentPos.y);
        } else if (this.state.activeTool === 'rectangle' || this.state.activeTool === 'cone') {
            const [start] = points;
            ctx.rect(start.x, start.y, currentPos.x - start.x, currentPos.y - start.y);
        } else if (this.state.activeTool === 'circle') {
            const radius = this._getDistance(points[0], currentPos);
            ctx.arc(points[0].x, points[0].y, radius, 0, 2 * Math.PI);
        } else if (this.state.activeTool === 'ellipse' && points.length === 2) {
            const rx = Math.abs(points[0].x - points[1].x);
            const ry = Math.abs(points[0].y - currentPos.y);
            ctx.ellipse(points[0].x, points[0].y, rx, ry, 0, 0, 2 * Math.PI);
        }
        
        ctx.stroke();
        ctx.setLineDash([]);
    },

    _drawObject(obj) {
        const points = obj.points.map(name => this.state.scene.points[name]);
        if (points.some(p => !p)) return;
        
        const ctx = this.ctx;
        const isSelected = this.state.selectedObject === obj.id;
        
        ctx.beginPath();
        ctx.strokeStyle = isSelected ? '#f59e0b' : (document.body.classList.contains('dark-mode') ? '#a5b4fc' : '#3f51b5');
        ctx.lineWidth = isSelected ? 4 : 3;
        ctx.lineJoin = 'round';

        if (obj.type === 'line') {
            ctx.moveTo(points[0].x, points[0].y);
            ctx.lineTo(points[1].x, points[1].y);
        } else if (obj.type === 'triangle') {
            ctx.moveTo(points[0].x, points[0].y);
            ctx.lineTo(points[1].x, points[1].y);
            ctx.lineTo(points[2].x, points[2].y);
            ctx.closePath();
        } else if (obj.type === 'rectangle') {
            const [p1, p2] = points;
            ctx.rect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
        } else if (obj.type === 'circle') {
            const radius = this._getDistance(points[0], points[1]);
            ctx.arc(points[0].x, points[0].y, radius, 0, 2 * Math.PI);
        } else if (obj.type === 'cone') {
            this._drawCone(points[0], points[1]);
        } else if (obj.type === 'ellipse') {
            const rx = Math.abs(points[0].x - points[1].x);
            const ry = Math.abs(points[0].y - points[2].y);
            ctx.ellipse(points[0].x, points[0].y, rx, ry, 0, 0, 2 * Math.PI);
        }
        
        ctx.stroke();
        
        // رسم التسميات
        if (obj.type === 'triangle') {
            this._drawTriangleLabels(obj, points);
        }
    },

    _drawCone(p1, p2) {
        const ctx = this.ctx;
        const tipX = p1.x;
        const tipY = p1.y;
        const baseY = p2.y;
        const radius = Math.abs(p2.x - p1.x);
        
        // القاعدة (ellipse)
        ctx.ellipse(tipX, baseY, radius, radius * 0.3, 0, 0, 2 * Math.PI);
        ctx.stroke();
        
        // الخطوط الجانبية
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - radius, baseY);
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + radius, baseY);
        ctx.stroke();
    },

    _drawTriangleLabels(obj, points) {
        // رسم أطوال الأضلاع
        this._drawLabel(points[0], points[1]);
        this._drawLabel(points[1], points[2]);
        this._drawLabel(points[2], points[0]);
        
        // رسم الزوايا
        this._drawAngleLabel(points[1], points[0], points[2]);
        this._drawAngleLabel(points[0], points[1], points[2]);
        this._drawAngleLabel(points[0], points[2], points[1]);
    },

    _drawPoint(name, p) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = this.state.selectedPoint === name ? '#f59e0b' : 'var(--primary-color)';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 16px Inter';
        ctx.fillStyle = document.body.classList.contains('dark-mode') ? '#e2e8f0' : '#1e293b';
        ctx.shadowColor = "white";
        ctx.shadowBlur = 4;
        ctx.fillText(name, p.x + 10, p.y - 10);
        ctx.shadowBlur = 0;
    },
    
    _drawGridBackground() {
        const ctx = this.ctx;
        const gridSize = 20;
        const gridColor = document.body.classList.contains('dark-mode') ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
        
        ctx.beginPath();
        for (let x = 0; x <= this.dom.canvas.width; x += gridSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.dom.canvas.height);
        }
        for (let y = 0; y <= this.dom.canvas.height; y += gridSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(this.dom.canvas.width, y);
        }
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.stroke();
    },

    _getDistance(p1, p2) {
        if (!p1 || !p2) return 0;
        return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    },

    _getMidpoint(p1, p2) {
        if (!p1 || !p2) return { x: 0, y: 0 };
        return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    },

    _calculateAngle(p1, p2, p3) {
        const a = this._getDistance(p2, p3);
        const b = this._getDistance(p1, p2);
        const c = this._getDistance(p1, p3);
        const angleRad = Math.acos((a * a + b * b - c * c) / (2 * a * b));
        return angleRad * (180 / Math.PI);
    },

    _drawLabel(p1, p2) {
        const dist = this._getDistance(p1, p2) / this.state.canvas.scale;
        const mid = this._getMidpoint(p1, p2);
        
        this.ctx.font = 'bold 13px Inter';
        this.ctx.fillStyle = '#e11d48';
        this.ctx.textAlign = 'center';
        this.ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
        this.ctx.shadowBlur = 6;
        this.ctx.fillText(dist.toFixed(1), mid.x, mid.y - 8);
        this.ctx.shadowBlur = 0;
        this.ctx.textAlign = 'start';
    },

    _drawAngleLabel(p1, p2, p3) {
        const angle = this._calculateAngle(p1, p2, p3);
        if (isNaN(angle)) return;
        
        const offset = 22;
        const dx1 = p1.x - p2.x, dy1 = p1.y - p2.y;
        const dx2 = p3.x - p2.x, dy2 = p3.y - p2.y;
        const angle1 = Math.atan2(dy1, dx1);
        const angle2 = Math.atan2(dy2, dx2);
        let bisectorAngle = (angle1 + angle2) / 2;

        if (Math.abs(angle1 - angle2) > Math.PI) {
            bisectorAngle += Math.PI;
        }

        const textX = p2.x + offset * Math.cos(bisectorAngle);
        const textY = p2.y + offset * Math.sin(bisectorAngle);

        this.ctx.font = 'bold 12px Inter';
        this.ctx.fillStyle = '#059669';
        this.ctx.textAlign = 'center';
        this.ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
        this.ctx.shadowBlur = 6;
        this.ctx.fillText(angle.toFixed(0) + '°', textX, textY);
        this.ctx.shadowBlur = 0;
        this.ctx.textAlign = 'start';
    },
    
    // ==================== INSPECTOR ====================
    updateInspector() {
        const title = document.getElementById('geo-inspector-title');
        const icon = document.getElementById('geo-inspector-icon');
        const content = this.dom.inspector;

        content.innerHTML = '';

        if (!this.state.selectedObject) {
            title.textContent = 'لم يتم تحديد شكل. ارسم أو حدد شكلاً';
            icon.textContent = '✏️';
            return;
        }

        const obj = this.state.scene.objects.find(o => o.id === this.state.selectedObject);
        if (!obj) return;

        title.textContent = `خصائص ${this._getObjectTypeName(obj.type)}`;
        icon.textContent = this._getObjectIcon(obj.type);

        const fields = this._generateInspectorFields(obj);
        
        fields.forEach(group => {
            content.innerHTML += this._createInputGroup(group.title, group.fields);
        });
    },

    _getObjectTypeName(type) {
        const names = {
            triangle: 'المثلث', rectangle: 'المستطيل', circle: 'الدائرة',
            line: 'القطعة المستقيمة', cone: 'المخروط', ellipse: 'القطع الناقص'
        };
        return names[type] || type;
    },

    _getObjectIcon(type) {
        const icons = {
            triangle: '🔺', rectangle: '⬜', circle: '⭕',
            line: '➖', cone: '🔻', ellipse: '⚪'
        };
        return icons[type] || '📐';
    },

    _generateInspectorFields(obj) {
        const groups = [];
        
        if (obj.type === 'triangle') {
            groups.push({
                title: 'الأضلاع',
                fields: [
                    { label: `الضلع a`, value: obj.props.sides.a.toFixed(2), key: 'side_a' },
                    { label: `الضلع b`, value: obj.props.sides.b.toFixed(2), key: 'side_b' },
                    { label: `الضلع c`, value: obj.props.sides.c.toFixed(2), key: 'side_c' }
                ]
            });
            groups.push({
                title: 'الزوايا',
                fields: [
                    { label: `الزاوية A`, value: obj.props.angles.A.toFixed(0) + '°', key: 'angle_A' },
                    { label: `الزاوية B`, value: obj.props.angles.B.toFixed(0) + '°', key: 'angle_B' },
                    { label: `الزاوية C`, value: obj.props.angles.C.toFixed(0) + '°', key: 'angle_C' }
                ]
            });
        } else if (obj.type === 'rectangle' || obj.type === 'cone') {
            groups.push({
                title: 'الأبعاد',
                fields: [
                    { label: 'العرض', value: obj.props.width.toFixed(2), key: 'width' },
                    { label: 'الارتفاع', value: obj.props.height.toFixed(2), key: 'height' }
                ]
            });
        } else if (obj.type === 'circle') {
            groups.push({
                title: 'الخصائص',
                fields: [
                    { label: 'نصف القطر', value: obj.props.radius.toFixed(2), key: 'radius' }
                ]
            });
        } else if (obj.type === 'ellipse') {
            groups.push({
                title: 'الخصائص',
                fields: [
                    { label: 'نصف القطر الأفقي', value: obj.props.radiusX.toFixed(2), key: 'radiusX' },
                    { label: 'نصف القطر العمودي', value: obj.props.radiusY.toFixed(2), key: 'radiusY' }
                ]
            });
        }
        
        return groups;
    },

    _createInputGroup(title, fields) {
        let html = `<div class="input-group"><div class="input-group-title">${title}</div>`;
        fields.forEach(field => {
            html += `
                <div class="input-row" data-key="${field.key}">
                    <label>${field.label}:</label>
                    <input type="text" class="geo-input" value="${field.value}" data-object-key="${field.key}">
                </div>
            `;
        });
        html += '</div>';
        return html;
    },
    
    // ==================== SOLVE & SEND ====================
    solve() {
        if (!this.state.selectedObject) {
            alert('يرجى تحديد شكل هندسي أولاً');
            return;
        }

        const obj = this.state.scene.objects.find(o => o.id === this.state.selectedObject);
        if (!obj) return;

        // جمع القيم المدخلة من المستخدم
        const userInputs = {};
        this.dom.inspector.querySelectorAll('.input-row').forEach(row => {
            const key = row.dataset.key;
            const input = row.querySelector('input');
            const value = parseFloat(input.value);
            if (!isNaN(value)) {
                userInputs[key] = value;
            }
        });

        // إنشاء كائن المسألة المنظمة
        const problemData = this.formatProblemData(obj, userInputs);
        
        // إرسال للمحادثة
        window.MathApp.chat.send(problemData);
        this.dom.modal.style.display = 'none';
    },

    formatProblemData(obj, userInputs) {
        const data = {
            type: 'structured_problem',
            tool: 'geometry_solver',
            shape: obj.type,
            givens: {},
            solve_for: null
        };

        if (obj.type === 'triangle') {
            data.givens = {
                sides: {},
                angles: {}
            };
            
            // جمع الأضلاع المعطاة
            ['side_a', 'side_b', 'side_c'].forEach(key => {
                if (userInputs[key]) {
                    data.givens.sides[key.replace('side_', '')] = userInputs[key];
                }
            });
            
            // جمع الزوايا المعطاة
            ['angle_A', 'angle_B', 'angle_C'].forEach(key => {
                if (userInputs[key]) {
                    data.givens.angles[key.replace('angle_', '')] = userInputs[key];
                }
            });
        } else if (obj.type === 'rectangle' || obj.type === 'cone') {
            data.givens = {
                width: userInputs.width || obj.props.width,
                height: userInputs.height || obj.props.height
            };
        } else if (obj.type === 'circle') {
            data.givens = {
                radius: userInputs.radius || obj.props.radius
            };
        } else if (obj.type === 'ellipse') {
            data.givens = {
                radiusX: userInputs.radiusX || obj.props.radiusX,
                radiusY: userInputs.radiusY || obj.props.radiusY
            };
        }
        
        return data;
    },

    formatProblemToHTML(data) {
        let html = '<h3>📐 مسألة هندسية من ورشة الهندسة</h3>';
        html += `<p><strong>الشكل:</strong> ${this._getObjectTypeName(data.shape)}</p>`;
        html += '<p><strong>المعطيات:</strong></p><ul>';
        
        if (data.shape === 'triangle') {
            if (data.givens.sides) {
                Object.entries(data.givens.sides).forEach(([key, val]) => {
                    html += `<li>الضلع ${key} = ${val}</li>`;
                });
            }
            if (data.givens.angles) {
                Object.entries(data.givens.angles).forEach(([key, val]) => {
                    html += `<li>الزاوية ${key} = ${val}°</li>`;
                });
            }
        } else if (data.shape === 'rectangle' || data.shape === 'cone') {
            html += `<li>العرض = ${data.givens.width}</li>`;
            html += `<li>الارتفاع = ${data.givens.height}</li>`;
        } else if (data.shape === 'circle') {
            html += `<li>نصف القطر = ${data.givens.radius}</li>`;
        } else if (data.shape === 'ellipse') {
            html += `<li>نصف القطر الأفقي = ${data.givens.radiusX}</li>`;
            html += `<li>نصف القطر العمودي = ${data.givens.radiusY}</li>`;
        }
        
        html += '</ul><p>يرجى حساب جميع الخصائص والمساحة والمحيط.</p>';
        return html;
    }
};