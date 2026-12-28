export const paginateCode = (
    code: string,
    linesPerPage: number = 40
): string[] => {
    const lines = code.split("\n");
    const pages: string[] = [];

    for (let i = 0; i < lines.length; i += linesPerPage) {
        pages.push(
            lines.slice(i, i + linesPerPage).join("\n")
        );
    }

    return pages;
};