export class TreeRenderModel {
    constructor({
        version = "3.0.0",
        subject = null,
        units = []
    } = {}) {
        this.version = version;

        this.subject = subject || {
            id: null,
            title: "",
            code: "",
            masteryPercent: 0
        };

        this.units = Array.isArray(units)
            ? units
            : [];

        const allSkills =
            this.units.flatMap(
                unit =>
                    unit.clusters.flatMap(
                        cluster =>
                            cluster.skills
                    )
            );

        this.statistics = {
            unitCount:
                this.units.length,

            skillCount:
                allSkills.length,

            emptyUnitCount:
                this.units.filter(
                    unit =>
                        unit.isEmpty
                ).length,

            flourishingSkillCount:
                allSkills.filter(
                    skill =>
                        skill.growthStatus ===
                        "Flourishing"
                ).length,

            notStartedSkillCount:
                allSkills.filter(
                    skill =>
                        skill.growthStatus ===
                        "NotStarted"
                ).length
        };

        this.bounds = {
            x: 0,
            y: 0,
            width: 0,
            height: 0
        };

        this.layout = {
            calculated: false,
            strategy: "Classic"
        };
    }

    static createEmpty() {
        return new TreeRenderModel();
    }
}