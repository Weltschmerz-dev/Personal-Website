export function appendDevCacheBust(assetUrl, cacheBustToken) {
    if (!assetUrl || !cacheBustToken || /^https?:\/\//i.test(assetUrl)) {
        return assetUrl
    }

    const joinChar = assetUrl.includes("?") ? "&" : "?"
    return `${assetUrl}${joinChar}devcb=${encodeURIComponent(cacheBustToken)}`
}

export function isLocalDevelopmentHost() {
    return window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" || window.location.hostname === "::1"
}


export async function fetchJsonFromFile(path) {
    try {
        const requestOptions = isLocalDevelopmentHost() ? { cache: "no-store" } : undefined
        const response = await fetch(path, requestOptions);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json(); // Parse and return JSON data
    } catch (error) {
        console.error('Error fetching JSON:', error);
        throw error; // Re-throw the error for higher-level handling
    }
}
