import { load_progress, save_progress, load_act, save_act } from "./storage.js";
import { categories } from "./data.js";

const checklist = document.querySelector("#checklist");
const progress_text = document.querySelector("#progress-text");
const progress_bar = document.querySelector("#progress-bar");
const act_selection = document.querySelector("#act-select");
const cmp_selection = document.querySelector("#only-completion");

const icons = {
    rosaries: {
        src: "./assets/rosaries.png",
        href: "https://hollowknight.wiki/w/Rosaries",
        alt: "Rosaries"
    },

    oil: {
        src: "./assets/oil.png",
        href: "https://hollowknight.wiki/w/Pale_Oil",
        alt: "Pale Oil"
    },

    steel: {
        src: "./assets/steel.png",
        href: "https://hollowknight.wiki/w/Steel_Soul_Mode_(Silksong)",
        alt: "Steel Soul Mode"
    }
};

const items = categories.flatMap(category =>
    category.items.map(item => ({
        ...item,
        completion: item.completion ?? category.completion ?? 0
    }))
);

let current_progress = load_progress();
let current_act = load_act();

function update_percentage() {
    const completed = items.reduce(
        (sum, item) => sum + (
            current_progress[item.id] ? item.completion : 0
        ), 0
    );

    const percentage = Number(completed.toFixed(2));

    progress_text.textContent = `${percentage}% Complete`;
    progress_bar.value = percentage;
}

function create_link(href) {
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    return link;
}

function create_icon(definition) {
    const icon = document.createElement("img");
    icon.src = definition.src;
    icon.alt = definition.alt;
    icon.className = "inline-icon";

    if (!definition.href) {
        return icon;
    }

    const link = create_link(definition.href);
    link.append(icon);

    return link;
}

function create_text(content = "") {
    const container = document.createElement("span");
    const pattern = /\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)|:([a-z_]+):/g;

    let last_index = 0;
    let match;

    while ((match = pattern.exec(content)) !== null) {
        container.append(document.createTextNode(
            content.slice(last_index, match.index)
        ));

        if (match[1] !== undefined) {
            const link = create_link(match[2]);
            link.textContent = match[1];

            container.append(link);
        } else {
            const definition = icons[match[3]];

            if (definition) {
                container.append(create_icon(definition));
            } else {
                container.append(document.createTextNode(match[0]));
            }
        }

        last_index = pattern.lastIndex;
    }

    container.append(document.createTextNode(content.slice(last_index)));
    return container;
}

function create_item(item) {
    const row = document.createElement("label");
    row.className = "item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(current_progress[item.id]);

    checkbox.addEventListener("change", () => {
        current_progress[item.id] = checkbox.checked;

        save_progress(current_progress);
        update_percentage();

        row.classList.toggle("completed", checkbox.checked);
    });

    row.classList.toggle("completed", checkbox.checked);
    row.append(checkbox);

    const text = document.createElement("span");
    text.className = "item-text";

    const content = create_text(item.name);

    if (item.wiki) {
        const link = create_link(item.wiki);
        link.append(content);
        text.append(link);
    } else {
        text.append(content);
    }

    row.append(text);

    return row;
}

function create_category(category) {
    const visible_items = category.items
        .filter(item => (item.act ?? 1) <= current_act)
        .sort((a, b) => a.position - b.position);

    if (visible_items.length === 0) {
        return null;
    }

    const section = document.createElement("section");
    section.className = "category";

    const heading = document.createElement("h2");

    if (category.wiki) {
        const link = create_link(category.wiki);
        link.textContent = category.name;

        heading.append(link);
    } else {
        heading.textContent = category.name;
    }

    section.append(heading);

    visible_items.forEach(item => {
        section.append(create_item(item));
    });

    return section;
}

function render() {
    checklist.replaceChildren();

    categories.forEach(category => {
        const section = create_category(category);

        if (section) {
            checklist.append(section);
        }
    });
}

act_selection.value = String(current_act);
act_selection.addEventListener("change", () => {
    current_act = Number(act_selection.value);
    save_act(current_act);
    render();
});

render();
update_percentage();
