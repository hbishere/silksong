export function load_progress() {
    try {
        return JSON.parse(
            localStorage.getItem("silksong-checklist")
        ) ?? {}
    } catch {
        console.log("failed to load progress")
        return {}; // default to nothing
    }
}

export function save_progress(progress) {
    try {
        localStorage.setItem("silksong-checklist", JSON.stringify(progress));
    } catch {
        console.log("failed to save progress")
        // can't save
    }
}

export function load_act() {
    try {
        const act = Number(localStorage.getItem("silksong-checklist-config"))
        return [1, 2, 3].includes(act) ? act : 1;
    } catch {
        console.log("failed to load config")
        return 1; // default to act 1
    }
}

export function save_act(act) {
    try {
        localStorage.setItem("silksong-checklist-config", String(act));
    } catch {
        console.log("failed to save config")
        // can't save
    }
}
