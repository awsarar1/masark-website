import {
    TreeRenderModel
} from "../Models/tree-render-model.js";

import {
    TreeUnitModel
} from "../Models/tree-unit-model.js?v=3.4.0";

import {
    TreeClusterModel
} from "../Models/tree-cluster-model.js";

import {
    TreeSkillModel
} from "../Models/tree-skill-model.js";

export class TreeDataMapper {
    constructor({
        skillsPerCluster = 3
    } = {}) {
        this.skillsPerCluster =
            Math.max(
                1,
                Number(
                    skillsPerCluster || 3
                )
            );
    }

    map(sourceTree) {
        if (
            !Array.isArray(sourceTree) ||
            sourceTree.length === 0
        ) {
            return TreeRenderModel.createEmpty();
        }

        const subject =
            sourceTree[0];

        const sourceUnits =
            Array.isArray(subject.children)
                ? subject.children
                : [];

        const units =
            sourceUnits.map(
                (unit, unitIndex) =>
                    this.mapUnit(
                        unit,
                        unitIndex
                    )
            );

        return new TreeRenderModel({
            version: "3.0.0",

            subject: {
                id:
                    subject.id ?? null,

                title:
                    subject.title || "",

                code:
                    subject.code || "",

                masteryPercent:
                    this.normalizePercentage(
                        subject.masteryPercent
                    )
            },

            units
        });
    }

    mapUnit(unit, unitIndex) {
        const sourceSkills =
            Array.isArray(unit.children)
                ? unit.children
                : [];

        const skills =
            sourceSkills.map(
                (skill, skillIndex) =>
                    this.mapSkill(
                        skill,
                        skillIndex,
                        unitIndex
                    )
            );

        const clusters =
            this.buildClusters(
                skills,
                unitIndex
            );

        return new TreeUnitModel({
            id:
                unit.id ?? null,

            index:
                unitIndex,

            title:
                unit.title || "",

            code:
                unit.code || "",

            masteryPercent:
                unit.masteryPercent,

            status:
                unit.status || "",

            lessons: unit.lessons || [],
            skills,

            clusters
        });
    }

    mapSkill(
        skill,
        skillIndex,
        unitIndex
    ) {
        const intelligence =
            skill.intelligence || {};

        const growthStatus =
            intelligence.growthStatus ||
            "NotStarted";

        return new TreeSkillModel({
            id:
                skill.id ?? null,

            index:
                skillIndex,

            unitIndex,

            title:
                skill.title || "",

            code:
                skill.code || "",

            masteryPercent:
                skill.masteryPercent,

            growthStatus,

            statusReason:
                intelligence.statusReason ||
                "",

            recommendation:
                intelligence.recommendation ||
                "",

            discussionCount:
                intelligence.discussionCount,

            exampleRequestCount:
                intelligence.exampleRequestCount,

            confusionScore:
                intelligence.averageConfusionScore,

            confidenceScore:
                intelligence.averageConfidenceScore,

            lastDiscussedAt:
                intelligence.lastDiscussedAt ||
                null,

            actionUrl:
                skill.actionUrl || "#",

            source:
                skill
        });
    }

    buildClusters(
        skills,
        unitIndex
    ) {
        const clusters = [];

        for (
            let index = 0;
            index < skills.length;
            index += this.skillsPerCluster
        ) {
            const clusterSkills =
                skills.slice(
                    index,
                    index +
                    this.skillsPerCluster
                );

            clusters.push(
                new TreeClusterModel({
                    id:
                        `unit-${unitIndex}-cluster-${clusters.length}`,

                    index:
                        clusters.length,

                    unitIndex,

                    skills:
                        clusterSkills
                })
            );
        }

        return clusters;
    }

    normalizePercentage(value) {
        const numericValue =
            Number(value || 0);

        return Math.min(
            Math.max(
                numericValue,
                0
            ),
            100
        );
    }
}