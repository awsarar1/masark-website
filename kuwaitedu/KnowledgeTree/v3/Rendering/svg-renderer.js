export class SvgRenderer {
    constructor({
        namespace =
        "http://www.w3.org/2000/svg"
    } = {}) {
        this.namespace =
            namespace;
    }

    create(
        tagName,
        attributes = {}
    ) {
        const element =
            document.createElementNS(
                this.namespace,
                tagName
            );

        Object.entries(attributes)
            .forEach(
                ([name, value]) => {
                    if (
                        value !== undefined &&
                        value !== null &&
                        value !== ""
                    ) {
                        element.setAttribute(
                            name,
                            String(value)
                        );
                    }
                }
            );

        return element;
    }

    append(
        parent,
        tagName,
        attributes = {}
    ) {
        if (!parent) {
            throw new Error(
                `Cannot append SVG element "${tagName}" because parent is missing.`
            );
        }

        const element =
            this.create(
                tagName,
                attributes
            );

        parent.appendChild(
            element
        );

        return element;
    }

    clear(element) {
        if (!element) {
            return;
        }

        while (element.firstChild) {
            element.removeChild(
                element.firstChild
            );
        }
    }

    setText(
        element,
        value
    ) {
        if (element) {
            element.textContent =
                String(value ?? "");
        }

        return element;
    }
}