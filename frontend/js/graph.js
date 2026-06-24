bootCommon('知识关系');

const graphTabs = document.getElementById('graphTabs');
const graphList = document.getElementById('graphList');
const conceptIndex = document.getElementById('conceptIndex');
let currentCategory = '全部';
const graphCategories = ['全部', ...new Set(conceptGraphGroups.map(group => group.category))];

function cardById(id) {
  return knowledgeCards.find(card => card.id === id);
}

function setGraphCategory(category) {
  currentCategory = category;
  renderTabs();
  renderGraph();
}
window.setGraphCategory = setGraphCategory;

function renderTabs() {
  graphTabs.innerHTML = graphCategories.map(category => `<span class="chip ${category === currentCategory ? 'active' : ''}" onclick="setGraphCategory('${category}')">${category}</span>`).join('');
}

function renderStep(step, index, steps) {
  const card = cardById(step.cardId);
  if (!card) return '';
  const edge = index < steps.length - 1 ? `<span class="graph-edge">${step.relation || '关联'} →</span>` : '';
  return `<a class="graph-node" href="knowledge.html?card=${card.id}" title="教材第 ${card.page} 页">${card.icon} ${card.title}</a>${edge}`;
}

function renderGraph() {
  const groups = currentCategory === '全部' ? conceptGraphGroups : conceptGraphGroups.filter(group => group.category === currentCategory);
  graphList.innerHTML = groups.map(group => `
    <article class="card graph-card" id="graph-${group.title}">
      <div class="chip-row"><span class="chip active">${group.category}</span></div>
      <h3>${group.title}</h3>
      <p>${group.desc}</p>
      <div class="graph-chain mt">${group.steps.map(renderStep).join('')}</div>
      <div class="mt small">${group.steps.map(step => cardById(step.cardId)).filter(Boolean).map(card => `${card.title}：教材第 ${card.page} 页`).join(' · ')}</div>
    </article>`).join('');
}

function renderConceptIndex() {
  const ids = [];
  conceptGraphGroups.forEach(group => group.steps.forEach(step => {
    if (!ids.includes(step.cardId)) ids.push(step.cardId);
  }));
  conceptIndex.innerHTML = ids.map(cardById).filter(Boolean).map(card => `<a class="chip" href="knowledge.html?card=${card.id}">${card.icon} ${card.title}</a>`).join('');
}

renderTabs();
renderGraph();
renderConceptIndex();
