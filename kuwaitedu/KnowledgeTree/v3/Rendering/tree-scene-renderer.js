import {
    SvgRenderer
} from "./svg-renderer.js";

export class TreeSceneRenderer {
    constructor({
        svg,
        scene
    } = {}) {
        if (!svg || !scene) {
            throw new Error(
                "SVG and scene elements are required."
            );
        }

        this.svg = svg;
        this.scene = scene;

        this.svgRenderer =
            new SvgRenderer();

        this.layers = {};
    }

    render(renderModel) {
        if (
            !renderModel?.layout
                ?.calculated
        ) {
            throw new Error(
                "Tree layout must be calculated before rendering."
            );
        }

        const canvas =
            renderModel.layout.canvas;

        this.svg.setAttribute(
            "viewBox",
            `0 0 ${canvas.width} ${canvas.height}`
        );

        this.svg.setAttribute(
            "preserveAspectRatio",
            "xMidYMid meet"
        );

        this.svgRenderer.clear(
            this.scene
        );

        this.createLayers();

        this.renderBackground(
            canvas
        );

        this.renderGround(
            canvas
        );

        this.renderRoots(
            canvas
        );

        this.renderTrunk(
            renderModel
        );

        this.renderPrimaryBranches(
            renderModel.units
        );

        this.renderSecondaryBranches(
            renderModel.units
        );

        this.renderTwigs(
            renderModel.units
        );

        this.renderLeaves(
            renderModel.units
        );

        this.renderLabels(
            renderModel
        );

        return this.layers;
    }

    createLayers() {
        const layerNames = [
            "background",
            "ground",
            "roots",
            "trunk",
            "primaryBranches",
            "secondaryBranches",
            "twigs",
            "leaves",
            "fruits",
            "labels",
            "interaction"
        ];

        layerNames.forEach(
            layerName => {
                const layer =
                    this.svgRenderer.append(
                        this.scene,
                        "g",
                        {
                            id:
                                `kt-v3-${layerName}-layer`,

                            class:
                                `kt-v3-layer kt-v3-${layerName}-layer`
                        }
                    );

                this.layers[
                    layerName
                ] = layer;
            }
        );
    }

    renderBackground(canvas) {
        this.svgRenderer.append(
            this.layers.background,
            "rect",
            {
                x: 0,
                y: 0,

                width:
                    canvas.width,

                height:
                    canvas.height,

                rx: 48,

                fill:
                    "#f8fcf7"
            }
        );

        this.svgRenderer.append(
            this.layers.background,
            "circle",
            {
                cx:
                    canvas.width - 250,

                cy: 165,

                r: 125,

                fill:
                    "#fff3bb",

                opacity:
                    0.62
            }
        );

        this.svgRenderer.append(
            this.layers.background,
            "circle",
            {
                cx:
                    canvas.width - 250,

                cy: 165,

                r: 54,

                fill:
                    "#f5d66d"
            }
        );
    }

    renderGround(canvas) {
        this.svgRenderer.append(
            this.layers.ground,
            "path",
            {
                d:
                    `M 70 ${canvas.groundY}
                     Q ${canvas.centerX}
                       ${canvas.groundY - 100}
                       ${canvas.width - 70}
                       ${canvas.groundY}
                     L ${canvas.width - 70}
                       ${canvas.height}
                     L 70
                       ${canvas.height}
                     Z`,

                fill:
                    "url(#treeGroundGradient)",

                class:
                    "kt-v3-ground"
            }
        );

        this.svgRenderer.append(
            this.layers.ground,
            "path",
            {
                d:
                    `M 80 ${canvas.groundY}
                     Q ${canvas.centerX}
                       ${canvas.groundY - 86}
                       ${canvas.width - 80}
                       ${canvas.groundY}`,

                fill:
                    "none",

                stroke:
                    "#79a96b",

                "stroke-width":
                    14,

                "stroke-linecap":
                    "round"
            }
        );
    }

    renderRoots(canvas) {
        const roots = [
            {
                x:
                    canvas.centerX - 700,

                y:
                    canvas.groundY + 170,

                controlX:
                    canvas.centerX - 310,

                controlY:
                    canvas.groundY + 45,

                width:
                    34
            },

            {
                x:
                    canvas.centerX - 330,

                y:
                    canvas.groundY + 225,

                controlX:
                    canvas.centerX - 170,

                controlY:
                    canvas.groundY + 65,

                width:
                    25
            },

            {
                x:
                    canvas.centerX + 330,

                y:
                    canvas.groundY + 225,

                controlX:
                    canvas.centerX + 170,

                controlY:
                    canvas.groundY + 65,

                width:
                    25
            },

            {
                x:
                    canvas.centerX + 700,

                y:
                    canvas.groundY + 170,

                controlX:
                    canvas.centerX + 310,

                controlY:
                    canvas.groundY + 45,

                width:
                    34
            }
        ];

        roots.forEach(root => {
            this.svgRenderer.append(
                this.layers.roots,
                "path",
                {
                    d:
                        `M ${canvas.centerX}
                           ${canvas.groundY - 5}
                         Q ${root.controlX}
                           ${root.controlY}
                           ${root.x}
                           ${root.y}`,

                    fill:
                        "none",

                    stroke:
                        "#62412c",

                    "stroke-width":
                        root.width,

                    "stroke-linecap":
                        "round",

                    class:
                        "kt-v3-root"
                }
            );
        });
    }

    renderTrunk(renderModel) {
        const trunk =
            renderModel.layout.trunk;

        const leftBottom =
            trunk.bottomX -
            trunk.widthBottom /
            2;

        const rightBottom =
            trunk.bottomX +
            trunk.widthBottom /
            2;

        const leftTop =
            trunk.topX -
            trunk.widthTop /
            2;

        const rightTop =
            trunk.topX +
            trunk.widthTop /
            2;

        this.svgRenderer.append(
            this.layers.trunk,
            "path",
            {
                d:
                    `M ${leftBottom}
                       ${trunk.bottomY}
                     C ${leftBottom + 20}
                       ${trunk.bottomY - 220},
                       ${leftTop - 20}
                       ${trunk.topY + 120},
                       ${leftTop}
                       ${trunk.topY}
                     C ${trunk.topX - 30}
                       ${trunk.topY - 38},
                       ${trunk.topX + 30}
                       ${trunk.topY - 38},
                       ${rightTop}
                       ${trunk.topY}
                     C ${rightTop + 20}
                       ${trunk.topY + 120},
                       ${rightBottom - 20}
                       ${trunk.bottomY - 220},
                       ${rightBottom}
                       ${trunk.bottomY}
                     Z`,

                fill:
                    "url(#treeTrunkGradient)",

                filter:
                    "url(#treeSoftShadow)",

                class:
                    "kt-v3-trunk"
            }
        );
    }

    renderPrimaryBranches(units) {
        units.forEach(unit => {
            const layout =
                unit.layout;

            const direction =
                layout.side === "left"
                    ? -1
                    : layout.side === "right"
                        ? 1
                        : 0;

            const controlX1 =
                layout.trunkAnchorX +
                direction * 170;

            const controlY1 =
                layout.trunkAnchorY -
                120;

            const controlX2 =
                layout.anchorX -
                direction * 140;

            const controlY2 =
                layout.anchorY + 80;

            this.svgRenderer.append(
                this.layers
                    .primaryBranches,

                "path",

                {
                    d:
                        `M ${layout.trunkAnchorX}
                           ${layout.trunkAnchorY}
                         C ${controlX1}
                           ${controlY1},
                           ${controlX2}
                           ${controlY2},
                           ${layout.anchorX}
                           ${layout.anchorY}`,

                    fill:
                        "none",

                    stroke:
                        unit.isEmpty
                            ? "#91877e"
                            : "#755139",

                    "stroke-width":
                        unit.isEmpty
                            ? 22
                            : 32,

                    "stroke-linecap":
                        "round",

                    opacity:
                        unit.isEmpty
                            ? 0.5
                            : 0.96,

                    class:
                        unit.isEmpty
                            ? "kt-v3-primary-branch kt-v3-future-branch"
                            : "kt-v3-primary-branch kt-v3-active-branch"
                }
            );
        });
    }

    renderSecondaryBranches(units) {
        units.forEach(unit => {
            unit.clusters.forEach(
                cluster => {
                    const unitLayout =
                        unit.layout;

                    const clusterLayout =
                        cluster.layout;

                    const direction =
                        clusterLayout
                            .direction ||
                        1;

                    this.svgRenderer.append(
                        this.layers
                            .secondaryBranches,

                        "path",

                        {
                            d:
                                `M ${unitLayout.anchorX}
                                   ${unitLayout.anchorY}
                                 C ${unitLayout.anchorX +
                                direction * 70}
                                   ${unitLayout.anchorY - 40},
                                   ${clusterLayout.anchorX -
                                direction * 55}
                                   ${clusterLayout.anchorY + 35},
                                   ${clusterLayout.anchorX}
                                   ${clusterLayout.anchorY}`,

                            fill:
                                "none",

                            stroke:
                                "#7d5a40",

                            "stroke-width":
                                14,

                            "stroke-linecap":
                                "round",

                            class:
                                "kt-v3-secondary-branch"
                        }
                    );
                }
            );
        });
    }

    renderTwigs(units) {
        units.forEach(unit => {
            unit.clusters.forEach(
                cluster => {
                    cluster.skills.forEach(
                        skill => {
                            this.svgRenderer.append(
                                this.layers.twigs,
                                "path",
                                {
                                    d:
                                        `M ${cluster.layout.anchorX}
                                           ${cluster.layout.anchorY}
                                         Q ${(cluster.layout.anchorX +
                                            skill.layout.x) / 2}
                                           ${(cluster.layout.anchorY +
                                            skill.layout.y) / 2 - 24}
                                           ${skill.layout.x}
                                           ${skill.layout.y}`,

                                    fill:
                                        "none",

                                    stroke:
                                        skill.isNotStarted
                                            ? "#aeb8b0"
                                            : "#765238",

                                    "stroke-width":
                                        skill.isNotStarted
                                            ? 5
                                            : 8,

                                    "stroke-linecap":
                                        "round",

                                    opacity:
                                        skill.isNotStarted
                                            ? 0.48
                                            : 0.92,

                                    class:
                                        skill.isNotStarted
                                            ? "kt-v3-twig kt-v3-future-twig"
                                            : "kt-v3-twig kt-v3-active-twig"
                                }
                            );
                        }
                    );
                }
            );
        });
    }

    renderLeaves(units) {
        units.forEach(unit => {
            unit.clusters.forEach(
                cluster => {
                    cluster.skills.forEach(
                        skill => {
                            this.renderSkillLeaf(
                                skill
                            );
                        }
                    );
                }
            );
        });
    }

    renderSkillLeaf(skill) {
        const style =
            this.getLeafStyle(
                skill.growthStatus
            );

        const group =
            this.svgRenderer.append(
                this.layers.leaves,
                "g",
                {
                    transform:
                        `translate(
                            ${skill.layout.x}
                            ${skill.layout.y}
                         )
                         rotate(
                            ${skill.layout.rotation}
                         )
                         scale(
                            ${skill.layout.scale}
                         )`,

                    class:
                        `kt-v3-leaf
                         ${style.cssClass}`,

                    "data-skill-id":
                        skill.id ?? "",

                    tabindex:
                        0,

                    role:
                        "button"
                }
            );

        this.svgRenderer.append(
            group,
            "path",
            {
                d:
                    skill.isNotStarted
                        ?
                        `M 0 -34
                         C 25 -36,
                           39 -15,
                           29 10
                         C 20 34,
                           -16 37,
                           -31 12
                         C -46 -12,
                           -26 -35,
                           0 -34
                         Z`
                        :
                        `M 0 -48
                         C 47 -52,
                           75 -20,
                           59 24
                         C 43 67,
                           -24 68,
                           -55 26
                         C -84 -17,
                           -47 -48,
                           0 -48
                         Z`,

                fill:
                    style.fill,

                stroke:
                    style.stroke,

                "stroke-width":
                    3,

                opacity:
                    skill.isNotStarted
                        ? 0.55
                        : 1
            }
        );

        const masteryText =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x: 0,
                    y: 8,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-leaf-mastery"
                }
            );

        this.svgRenderer.setText(
            masteryText,
            skill.isNotStarted
                ? "•"
                : `${this.formatNumber(
                    skill.masteryPercent
                )}%`
        );

        if (skill.hasFruit) {
            this.renderFruit(
                skill
            );
        }
    }

    renderFruit(skill) {
        const fruitGroup =
            this.svgRenderer.append(
                this.layers.fruits,
                "g",
                {
                    transform:
                        `translate(
                            ${skill.layout.x + 42}
                            ${skill.layout.y - 32}
                         )`,

                    class:
                        "kt-v3-fruit"
                }
            );

        this.svgRenderer.append(
            fruitGroup,
            "circle",
            {
                cx: 0,
                cy: 0,
                r: 14,
                fill: "#dc4c44",
                stroke: "#a72e2a",
                "stroke-width": 2
            }
        );

        this.svgRenderer.append(
            fruitGroup,
            "ellipse",
            {
                cx: 8,
                cy: -14,
                rx: 8,
                ry: 4,
                fill: "#4f985b",
                transform:
                    "rotate(-25 8 -14)"
            }
        );
    }

    renderLabels(renderModel) {
        this.renderSubjectLabel(
            renderModel
        );

        renderModel.units.forEach(
            unit => {
                this.renderUnitLabel(
                    unit
                );

                unit.clusters.forEach(
                    cluster => {
                        cluster.skills.forEach(
                            skill => {
                                this.renderSkillLabel(
                                    skill
                                );
                            }
                        );
                    }
                );
            }
        );
    }

    renderSubjectLabel(renderModel) {
        const subject =
            renderModel.subject;

        const group =
            this.svgRenderer.append(
                this.layers.labels,
                "g",
                {
                    class:
                        "kt-v3-subject-label"
                }
            );

        this.svgRenderer.append(
            group,
            "rect",
            {
                x:
                    subject.layout.x -
                    155,

                y:
                    subject.layout.y -
                    55,

                width:
                    310,

                height:
                    110,

                rx:
                    28,

                fill:
                    "rgba(255,255,255,.95)",

                stroke:
                    "#d6e5d4",

                "stroke-width":
                    2
            }
        );

        const title =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x:
                        subject.layout.x,

                    y:
                        subject.layout.y -
                        5,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-trunk-title"
                }
            );

        this.svgRenderer.setText(
            title,
            this.truncateText(
                subject.title,
                30
            )
        );

        const mastery =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x:
                        subject.layout.x,

                    y:
                        subject.layout.y +
                        31,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-trunk-mastery"
                }
            );

        this.svgRenderer.setText(
            mastery,
            `${this.formatNumber(
                subject.masteryPercent
            )}% إتقان`
        );
    }

    renderUnitLabel(unit) {
        const width =
            270;

        const height =
            86;

        let x =
            unit.layout.anchorX -
            width / 2;

        let y =
            unit.layout.anchorY -
            height / 2;

        if (
            unit.layout.side ===
            "left"
        ) {
            x =
                unit.layout.anchorX -
                width -
                28;
        }

        if (
            unit.layout.side ===
            "right"
        ) {
            x =
                unit.layout.anchorX +
                28;
        }

        if (
            unit.layout.side ===
            "center"
        ) {
            y =
                unit.layout.anchorY -
                height -
                24;
        }

        const group =
            this.svgRenderer.append(
                this.layers.labels,
                "g",
                {
                    class:
                        unit.isEmpty
                            ? "kt-v3-unit-label kt-v3-future-unit-label"
                            : "kt-v3-unit-label kt-v3-active-unit-label"
                }
            );

        this.svgRenderer.append(
            group,
            "rect",
            {
                x,
                y,
                width,
                height,
                rx: 24,

                fill:
                    "rgba(255,255,255,.95)",

                stroke:
                    unit.isEmpty
                        ? "#c6cec8"
                        : "#d5e6d3",

                "stroke-width":
                    2,

                opacity:
                    unit.isEmpty
                        ? 0.78
                        : 1
            }
        );

        const title =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x:
                        x +
                        width / 2,

                    y:
                        y + 37,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-unit-title"
                }
            );

        this.svgRenderer.setText(
            title,
            this.truncateText(
                unit.title,
                29
            )
        );

        const subtitle =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x:
                        x +
                        width / 2,

                    y:
                        y + 66,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-unit-mastery"
                }
            );

        this.svgRenderer.setText(
            subtitle,
            unit.isEmpty
                ? "بانتظار مهارات التعلم"
                : `${this.formatNumber(
                    unit.masteryPercent
                )}% إتقان`
        );
    }

    renderSkillLabel(skill) {
        const group =
            this.svgRenderer.append(
                this.layers.labels,
                "g",
                {
                    transform:
                        `translate(
                            ${skill.layout.x}
                            ${skill.layout.y}
                         )`,

                    class:
                        "kt-v3-skill-label"
                }
            );

        this.svgRenderer.append(
            group,
            "rect",
            {
                x: -105,
                y: 70,
                width: 210,
                height: 46,
                rx: 15,

                fill:
                    "rgba(255,255,255,.94)",

                stroke:
                    "#a7b8aa",

                "stroke-width":
                    1.5
            }
        );

        const text =
            this.svgRenderer.append(
                group,
                "text",
                {
                    x: 0,
                    y: 99,

                    "text-anchor":
                        "middle",

                    class:
                        "svg-leaf-title"
                }
            );

        this.svgRenderer.setText(
            text,
            this.truncateText(
                skill.title,
                23
            )
        );
    }

    getLeafStyle(status) {
        const styles = {
            Flourishing: {
                fill: "#40a95c",
                stroke: "#1f7439",
                cssClass: "flourishing"
            },

            Stable: {
                fill: "#62b777",
                stroke: "#317c46",
                cssClass: "stable"
            },

            Growing: {
                fill: "#91c971",
                stroke: "#598f46",
                cssClass: "growing"
            },

            Emerging: {
                fill: "#c3d983",
                stroke: "#819653",
                cssClass: "emerging"
            },

            NeedsReview: {
                fill: "#e3b84f",
                stroke: "#af7c20",
                cssClass: "needs-review"
            },

            NeedsSupport: {
                fill: "#dd824a",
                stroke: "#a84f25",
                cssClass: "needs-support"
            },

            NotStarted: {
                fill: "#d5ddd7",
                stroke: "#9ba69e",
                cssClass: "not-started"
            }
        };

        return styles[status] ||
            styles.NotStarted;
    }

    formatNumber(value) {
        return Number(value || 0)
            .toFixed(1)
            .replace(".0", "");
    }

    truncateText(
        value,
        maximumLength
    ) {
        const text =
            String(value || "");

        if (
            text.length <=
            maximumLength
        ) {
            return text;
        }

        return `${text.substring(
            0,
            maximumLength - 1
        )}…`;
    }
}