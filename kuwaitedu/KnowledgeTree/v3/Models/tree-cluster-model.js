export class TreeClusterModel {
    constructor({
        id = "",
        index = 0,
        unitIndex = 0,
        skills = []
    } = {}) {
        this.id = id;
        this.index = index;
        this.unitIndex = unitIndex;
        this.skills = Array.isArray(skills)
            ? skills
            : [];

        this.layout = {
            anchorX: 0,
            anchorY: 0,
            angle: 0,
            direction: 1
        };
    }
}