export class TreeLayoutEngine {
    constructor({
        width = 2200,
        height = 1450
    } = {}) {
        this.width = width;
        this.height = height;

        this.centerX =
            width / 2;

        this.groundY =
            1180;

        this.trunkTopY =
            660;

        this.trunkBottomY =
            this.groundY;
    }

    calculate(renderModel) {
        if (!renderModel) {
            throw new Error(
                "TreeRenderModel is required."
            );
        }

        this.calculateSubjectLayout(
            renderModel
        );

        this.calculateUnitsLayout(
            renderModel.units
        );

        this.calculateClustersLayout(
            renderModel.units
        );

        this.calculateSkillsLayout(
            renderModel.units
        );

        renderModel.bounds = {
            x: 60,
            y: 70,
            width:
                this.width - 120,
            height:
                this.height - 120
        };

        renderModel.layout = {
            calculated: true,
            strategy: "ClassicV3",

            canvas: {
                width:
                    this.width,

                height:
                    this.height,

                centerX:
                    this.centerX,

                groundY:
                    this.groundY
            },

            trunk: {
                topX:
                    this.centerX,

                topY:
                    this.trunkTopY,

                bottomX:
                    this.centerX,

                bottomY:
                    this.trunkBottomY,

                widthTop:
                    145,

                widthBottom:
                    230
            }
        };

        return renderModel;
    }

    calculateSubjectLayout(
        renderModel
    ) {
        renderModel.subject.layout = {
            x:
                this.centerX,

            y:
                930
        };
    }

    calculateUnitsLayout(
        units
    ) {
        const count =
            units.length;

        if (count === 0) {
            return;
        }

        const positions =
            this.getUnitPositions(
                count
            );

        units.forEach(
            (unit, index) => {
                const position =
                    positions[index];

                unit.layout = {
                    ...unit.layout,

                    sectorIndex:
                        index,

                    anchorX:
                        position.x,

                    anchorY:
                        position.y,

                    angle:
                        position.angle,

                    side:
                        position.side,

                    trunkAnchorX:
                        this.centerX +
                        position.trunkOffsetX,

                    trunkAnchorY:
                        this.trunkTopY +
                        position.trunkOffsetY
                };
            }
        );
    }

    getUnitPositions(
        count
    ) {
        const presets = {
            1: [
                {
                    x: 1100,
                    y: 285,
                    side: "center",
                    angle: -90,
                    trunkOffsetX: 0,
                    trunkOffsetY: 10
                }
            ],

            2: [
                {
                    x: 590,
                    y: 390,
                    side: "left",
                    angle: -145,
                    trunkOffsetX: -45,
                    trunkOffsetY: 30
                },

                {
                    x: 1610,
                    y: 390,
                    side: "right",
                    angle: -35,
                    trunkOffsetX: 45,
                    trunkOffsetY: 30
                }
            ],

            3: [
                {
                    x: 540,
                    y: 430,
                    side: "left",
                    angle: -155,
                    trunkOffsetX: -55,
                    trunkOffsetY: 40
                },

                {
                    x: 1100,
                    y: 230,
                    side: "center",
                    angle: -90,
                    trunkOffsetX: 0,
                    trunkOffsetY: 5
                },

                {
                    x: 1660,
                    y: 430,
                    side: "right",
                    angle: -25,
                    trunkOffsetX: 55,
                    trunkOffsetY: 40
                }
            ],

            4: [
                {
                    x: 450,
                    y: 480,
                    side: "left",
                    angle: -165,
                    trunkOffsetX: -65,
                    trunkOffsetY: 55
                },

                {
                    x: 820,
                    y: 255,
                    side: "left",
                    angle: -115,
                    trunkOffsetX: -25,
                    trunkOffsetY: 10
                },

                {
                    x: 1380,
                    y: 255,
                    side: "right",
                    angle: -65,
                    trunkOffsetX: 25,
                    trunkOffsetY: 10
                },

                {
                    x: 1750,
                    y: 480,
                    side: "right",
                    angle: -15,
                    trunkOffsetX: 65,
                    trunkOffsetY: 55
                }
            ],

            5: [
                {
                    x: 390,
                    y: 520,
                    side: "left",
                    angle: -170,
                    trunkOffsetX: -70,
                    trunkOffsetY: 65
                },

                {
                    x: 720,
                    y: 300,
                    side: "left",
                    angle: -130,
                    trunkOffsetX: -35,
                    trunkOffsetY: 20
                },

                {
                    x: 1100,
                    y: 190,
                    side: "center",
                    angle: -90,
                    trunkOffsetX: 0,
                    trunkOffsetY: 0
                },

                {
                    x: 1480,
                    y: 300,
                    side: "right",
                    angle: -50,
                    trunkOffsetX: 35,
                    trunkOffsetY: 20
                },

                {
                    x: 1810,
                    y: 520,
                    side: "right",
                    angle: -10,
                    trunkOffsetX: 70,
                    trunkOffsetY: 65
                }
            ]
        };

        if (presets[count]) {
            return presets[count];
        }

        return this.createDynamicUnitPositions(
            count
        );
    }

    createDynamicUnitPositions(
        count
    ) {
        const positions = [];

        const startAngle =
            200;

        const endAngle =
            340;

        const radiusX =
            760;

        const radiusY =
            430;

        for (
            let index = 0;
            index < count;
            index++
        ) {
            const progress =
                count === 1
                    ? 0.5
                    : index /
                    (count - 1);

            const angle =
                startAngle +
                (
                    endAngle -
                    startAngle
                ) *
                progress;

            const radians =
                angle *
                Math.PI /
                180;

            const x =
                this.centerX +
                radiusX *
                Math.cos(
                    radians
                );

            const y =
                610 +
                radiusY *
                Math.sin(
                    radians
                );

            let side =
                "center";

            if (
                x <
                this.centerX - 100
            ) {
                side =
                    "left";
            } else if (
                x >
                this.centerX + 100
            ) {
                side =
                    "right";
            }

            positions.push({
                x,
                y,
                side,
                angle,

                trunkOffsetX:
                    side === "left"
                        ? -55
                        : side === "right"
                            ? 55
                            : 0,

                trunkOffsetY:
                    Math.abs(
                        x -
                        this.centerX
                    ) /
                    15
            });
        }

        return positions;
    }

    calculateClustersLayout(
        units
    ) {
        units.forEach(
            unit => {
                const clusterCount =
                    unit.clusters.length;

                if (
                    clusterCount === 0
                ) {
                    return;
                }

                const direction =
                    unit.layout.side ===
                        "left"
                        ? -1
                        : unit.layout.side ===
                            "right"
                            ? 1
                            : 0;

                unit.clusters.forEach(
                    (cluster, index) => {
                        const level =
                            Math.floor(
                                index / 2
                            );

                        const alternating =
                            index % 2 === 0
                                ? -1
                                : 1;

                        let clusterDirection =
                            direction;

                        if (
                            direction === 0
                        ) {
                            clusterDirection =
                                alternating;
                        }

                        cluster.layout = {
                            ...cluster.layout,

                            anchorX:
                                unit.layout
                                    .anchorX +
                                clusterDirection *
                                (
                                    185 +
                                    level * 145
                                ),

                            anchorY:
                                unit.layout
                                    .anchorY +
                                alternating *
                                (
                                    120 +
                                    level * 40
                                ),

                            angle:
                                unit.layout.angle,

                            direction:
                                clusterDirection
                        };
                    }
                );
            }
        );
    }

    calculateSkillsLayout(
        units
    ) {
        units.forEach(
            unit => {
                unit.clusters.forEach(
                    cluster => {
                        const pattern =
                            this.getSkillPattern(
                                cluster.skills
                                    .length
                            );

                        cluster.skills.forEach(
                            (skill, index) => {
                                const point =
                                    pattern[index];

                                const direction =
                                    cluster.layout
                                        .direction ||
                                    1;

                                skill.layout = {
                                    ...skill.layout,

                                    x:
                                        cluster.layout
                                            .anchorX +
                                        direction *
                                        point.x,

                                    y:
                                        cluster.layout
                                            .anchorY +
                                        point.y,

                                    rotation:
                                        direction *
                                        point.rotation,

                                    scale:
                                        skill.isNotStarted
                                            ? 0.64
                                            : 0.92 +
                                            skill
                                                .masteryPercent /
                                            500
                                };
                            }
                        );
                    }
                );
            }
        );
    }

    getSkillPattern(
        count
    ) {
        const patterns = {
            1: [
                {
                    x: 125,
                    y: 0,
                    rotation: 0
                }
            ],

            2: [
                {
                    x: 110,
                    y: -82,
                    rotation: -12
                },

                {
                    x: 125,
                    y: 82,
                    rotation: 12
                }
            ],

            3: [
                {
                    x: 105,
                    y: -105,
                    rotation: -15
                },

                {
                    x: 155,
                    y: 0,
                    rotation: 0
                },

                {
                    x: 105,
                    y: 105,
                    rotation: 15
                }
            ]
        };

        return patterns[count] ||
            patterns[1];
    }
}