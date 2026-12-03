export function presentationPrefix(paper) {
    const id = Number(paper.parampre?.id);
    if ([97, 116, 463].includes(id)) return 'O';
    return id === 98 ? 'P' : null;
}
