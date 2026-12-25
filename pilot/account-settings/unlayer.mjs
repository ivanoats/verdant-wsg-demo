/**
 * Takes the rules out of their cascade layers and leaves them in place. Panda
 * writes its layers in order, weakest first, so source order then decides what
 * layer order did. Expects minified CSS from Panda, which has no comments.
 */
export const unlayer = (css) => {
  // For each open block, whether it is a layer whose braces are dropped.
  const blocks = []
  return css.replace(/"(?:\\.|[^"\\])*"|@layer[^{;]*[{;]|[{}]/g, (match) => {
    if (match.startsWith('"')) return match
    if (match === '}') return blocks.pop() ? '' : match
    if (match.endsWith(';')) return ''
    const isLayer = match.startsWith('@layer')
    blocks.push(isLayer)
    return isLayer ? '' : match
  })
}
