/**
 * Reordena un documento moviéndolo up/down entre hermanos y
 * reasigna `order` = índice (0..n-1) para mantener secuencia estable.
 *
 * @param {import('mongoose').Model} Model
 * @param {string} id
 * @param {'up'|'down'} direction
 * @param {object} [siblingFilter] filtro de hermanos (ej. misma categoría)
 */
async function moveByDirection(Model, id, direction, siblingFilter = {}) {
  const siblings = await Model.find(siblingFilter).sort({
    order: 1,
    name: 1,
    createdAt: 1,
  });

  const index = siblings.findIndex((item) => String(item._id) === String(id));

  if (index === -1) {
    return null;
  }

  const targetIndex = direction === "up" ? index - 1 : index + 1;

  if (targetIndex < 0 || targetIndex >= siblings.length) {
    return siblings[index];
  }

  const [item] = siblings.splice(index, 1);
  siblings.splice(targetIndex, 0, item);

  await Promise.all(
    siblings.map(async (sibling, order) => {
      if (sibling.order !== order) {
        sibling.order = order;
        await sibling.save();
      }
    })
  );

  return siblings[targetIndex];
}

module.exports = {
  moveByDirection,
};
