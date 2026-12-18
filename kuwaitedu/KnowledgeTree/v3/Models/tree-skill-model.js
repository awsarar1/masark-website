export class TreeSkillModel {
    constructor({
        id = null,
        index = 0,
        unitIndex = 0,
        title = "",
        code = "",
        masteryPercent = 0,
        growthStatus = "NotStarted",
        statusReason = "",
        recommendation = "",
        discussionCount = 0,
        exampleRequestCount = 0,
        confusionScore = 0,
        confidenceScore = 0,
        lastDiscussedAt = null,
        actionUrl = "#",
        source = null
    } = {}) {
        this.id = id;
        this.index = index;
        this.unitIndex = unitIndex;

        this.title = title;
        this.code = code;

        this.masteryPercent =
            TreeSkillModel.normalizePercentage(
                masteryPercent
            );

        this.growthStatus =
            growthStatus || "NotStarted";

        this.statusReason = statusReason;
        this.recommendation = recommendation;

        this.discussionCount =
            Number(discussionCount || 0);

        this.exampleRequestCount =
            Number(exampleRequestCount || 0);

        this.confusionScore =
            Number(confusionScore || 0);

        this.confidenceScore =
            Number(confidenceScore || 0);

        this.lastDiscussedAt =
            lastDiscussedAt;

        this.actionUrl =
            actionUrl || "#";

        this.hasFruit =
            this.growthStatus === "Flourishing";

        this.isNotStarted =
            this.growthStatus === "NotStarted";

        this.source = source;

        this.layout = {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1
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