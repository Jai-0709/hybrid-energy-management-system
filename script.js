// Energy Management System - Real-time Simulation

class EnergyManagementSystem {
    constructor() {
        this.solarOutput = 0;
        this.windOutput = 0;
        this.gridFlow = 0;
        this.batteryLevel = 50; // percentage
        this.batteryCapacity = 500; // kWh
        this.dailyProduction = 0;
        this.peakPower = 0;
        this.startTime = Date.now();
        
        this.initCanvas();
        this.initSimulation();
        this.startUpdates();
    }

    initCanvas() {
        this.canvas = document.getElementById('energyFlowCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        this.particles = [];
        this.animateCanvas();
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    initSimulation() {
        // Simulate varying energy production
        setInterval(() => {
            // Solar varies with time of day simulation
            const hour = new Date().getHours();
            const solarFactor = Math.max(0, Math.sin((hour - 6) * Math.PI / 12));
            this.solarOutput = (30 + Math.random() * 20) * solarFactor;
            
            // Wind varies randomly
            this.windOutput = 20 + Math.random() * 40;
            
            // Grid flow based on surplus/deficit
            const totalRenewable = this.solarOutput + this.windOutput;
            const demand = 60 + Math.random() * 20;
            this.gridFlow = demand - totalRenewable;
            
            // Update battery
            const surplus = totalRenewable - demand;
            if (surplus > 0 && this.batteryLevel < 100) {
                this.batteryLevel = Math.min(100, this.batteryLevel + surplus / 50);
            } else if (surplus < 0 && this.batteryLevel > 0) {
                this.batteryLevel = Math.max(0, this.batteryLevel + surplus / 50);
            }
            
            // Track daily production
            this.dailyProduction += (this.solarOutput + this.windOutput) / 3600;
            
            // Track peak power
            this.peakPower = Math.max(this.peakPower, totalRenewable);
            
            this.updateUI();
            this.createParticles();
        }, 1000);
    }

    updateUI() {
        // Solar Panel
        document.querySelector('.solar-output').textContent = `${this.solarOutput.toFixed(1)} kW`;
        document.querySelector('.solar-efficiency').textContent = `${(this.solarOutput / 50 * 100).toFixed(0)}%`;
        document.querySelector('.solar-progress').style.width = `${(this.solarOutput / 50 * 100)}%`;
        
        // Wind Turbine
        const windSpeed = (this.windOutput / 10).toFixed(1);
        document.querySelector('.wind-output').textContent = `${this.windOutput.toFixed(1)} kW`;
        document.querySelector('.wind-speed').textContent = `${windSpeed} m/s`;
        document.querySelector('.wind-progress').style.width = `${(this.windOutput / 60 * 100)}%`;
        
        // Grid
        const gridStatus = this.gridFlow > 0 ? 'IMPORTING' : 'EXPORTING';
        document.querySelector('.grid-status').textContent = gridStatus;
        document.querySelector('.grid-flow').textContent = `${Math.abs(this.gridFlow).toFixed(1)} kW`;
        document.querySelector('.grid-progress').style.width = `${Math.min(100, Math.abs(this.gridFlow) / 30 * 100)}%`;
        
        // Total Output
        const totalOutput = this.solarOutput + this.windOutput;
        document.getElementById('totalOutput').textContent = totalOutput.toFixed(1);
        
        // Battery
        document.getElementById('batteryLevel').style.height = `${this.batteryLevel}%`;
        document.getElementById('batteryPercentage').textContent = `${Math.round(this.batteryLevel)}%`;
        document.getElementById('storedEnergy').textContent = `${(this.batteryLevel * this.batteryCapacity / 100).toFixed(1)} kWh`;
        
        const chargeRate = (this.solarOutput + this.windOutput - 60);
        document.getElementById('chargeRate').textContent = `${chargeRate > 0 ? '+' : ''}${chargeRate.toFixed(1)} kW`;
        
        const storageMode = chargeRate > 0 ? 'CHARGING' : chargeRate < 0 ? 'DISCHARGING' : 'IDLE';
        document.getElementById('storageMode').textContent = storageMode;
        
        // Analytics
        document.getElementById('dailyProduction').textContent = `${this.dailyProduction.toFixed(1)} kWh`;
        document.getElementById('co2Saved').textContent = `${(this.dailyProduction * 0.5).toFixed(1)} kg`;
        document.getElementById('peakPower').textContent = `${this.peakPower.toFixed(1)} kW`;
        document.getElementById('costSavings').textContent = `$${(this.dailyProduction * 0.12).toFixed(2)}`;
        
        // Renewable Mix Chart
        const total = this.solarOutput + this.windOutput + Math.abs(this.gridFlow);
        const solarPercent = (this.solarOutput / total * 100) || 0;
        const windPercent = (this.windOutput / total * 100) || 0;
        const gridPercent = (Math.abs(this.gridFlow) / total * 100) || 0;
        
        document.getElementById('solarBar').style.width = `${solarPercent}%`;
        document.getElementById('windBar').style.width = `${windPercent}%`;
        document.getElementById('gridBar').style.width = `${gridPercent}%`;
    }

    createParticles() {
        // Create energy flow particles
        const sources = [
            { x: this.canvas.width * 0.2, y: this.canvas.height * 0.1, active: this.solarOutput > 5, color: '#ffd700' },
            { x: this.canvas.width * 0.8, y: this.canvas.height * 0.1, active: this.windOutput > 5, color: '#00b8ff' },
        ];
        
        const targets = [
            { x: this.canvas.width * 0.2, y: this.canvas.height * 0.85, color: '#00ff9d' },
            { x: this.canvas.width * 0.8, y: this.canvas.height * 0.85, color: '#00ff9d' },
        ];
        
        sources.forEach(source => {
            if (source.active && Math.random() > 0.7) {
                const target = targets[Math.floor(Math.random() * targets.length)];
                this.particles.push({
                    x: source.x,
                    y: source.y,
                    targetX: target.x,
                    targetY: target.y,
                    progress: 0,
                    color: source.color,
                    size: 3 + Math.random() * 3
                });
            }
        });
    }

    animateCanvas() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid lines
        this.ctx.strokeStyle = 'rgba(0, 255, 157, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.canvas.width; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i < this.canvas.height; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
        
        // Update and draw particles
        this.particles = this.particles.filter(particle => {
            particle.progress += 0.01;
            
            if (particle.progress >= 1) return false;
            
            const x = particle.x + (particle.targetX - particle.x) * particle.progress;
            const y = particle.y + (particle.targetY - particle.y) * particle.progress;
            
            // Draw particle with glow
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = particle.color;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(x, y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            return true;
        });
        
        // Draw connection lines
        this.drawConnectionLines();
        
        requestAnimationFrame(() => this.animateCanvas());
    }

    drawConnectionLines() {
        const nodes = [
            { x: this.canvas.width * 0.2, y: this.canvas.height * 0.1, active: this.solarOutput > 5 },
            { x: this.canvas.width * 0.8, y: this.canvas.height * 0.1, active: this.windOutput > 5 },
            { x: this.canvas.width * 0.2, y: this.canvas.height * 0.85, active: true },
            { x: this.canvas.width * 0.8, y: this.canvas.height * 0.85, active: true },
        ];
        
        this.ctx.strokeStyle = 'rgba(0, 255, 157, 0.2)';
        this.ctx.lineWidth = 2;
        
        // Draw lines between nodes
        for (let i = 0; i < nodes.length - 1; i++) {
            if (nodes[i].active) {
                this.ctx.beginPath();
                this.ctx.moveTo(nodes[i].x, nodes[i].y);
                this.ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
                this.ctx.stroke();
            }
        }
        
        // Draw nodes
        nodes.forEach(node => {
            if (node.active) {
                this.ctx.fillStyle = 'rgba(0, 255, 157, 0.3)';
                this.ctx.beginPath();
                this.ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.strokeStyle = '#00ff9d';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        });
    }

    startUpdates() {
        // Update time displays
        setInterval(() => {
            const now = new Date();
            document.getElementById('lastUpdate').textContent = now.toLocaleTimeString();
            
            const uptime = Math.floor((Date.now() - this.startTime) / 1000);
            const hours = Math.floor(uptime / 3600).toString().padStart(2, '0');
            const minutes = Math.floor((uptime % 3600) / 60).toString().padStart(2, '0');
            const seconds = (uptime % 60).toString().padStart(2, '0');
            document.getElementById('uptime').textContent = `${hours}:${minutes}:${seconds}`;
        }, 1000);
    }
}

// Initialize the system when page loads
document.addEventListener('DOMContentLoaded', () => {
    new EnergyManagementSystem();
});
