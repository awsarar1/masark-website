export class TreeUnitModel {
    constructor({
        id = null,
        index = 0,
        title = "",
        code = "",
        masteryPercent = 0,
        status = "",
        lessons = [],
        skills = [],
        clusters = []
    } = {}) {
        this.id = id;
        this.index = index;

        this.title = title;
        this.code = code;

        this.masteryPercent =
            TreeUnitModel.normalizePercentage(
                masteryPercent
            );

        this.status = status;
        this.lessons = lessons;

        this.skills = Array.isArray(skills)
            ? skills
            : [];

        this.clusters = Array.isArray(clusters)
            ? clusters
            : [];

        this.isEmpty =
            this.skills.length === 0;

        this.layout = {
            sectorIndex: index,
            anchorX: 0,
            anchorY: 0,
            angle: 0,
            side: "center"
        };
    }

    static normalizePercentage(value) {
        const numericValue =
            Number(value || 0);

        return Math.min(
            Math.max(numericValue, 0),
            100
        );
    }
}