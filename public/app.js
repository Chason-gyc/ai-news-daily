const list = document.querySelector('#newsList');
const emptyState = document.querySelector('#emptyState');
const frontierGrid = document.querySelector('#frontierGrid');
const frontierEmptyState = document.querySelector('#frontierEmptyState');
const frontierMeta = document.querySelector('#frontierMeta');
const updatedAt = document.querySelector('#updatedAt');
const count = document.querySelector('#count');
const sources = document.querySelector('#sources');
const refreshButton = document.querySelector('#refreshButton');
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanels = document.querySelectorAll('.tab-panel');
const gpuRankings = document.querySelector('#gpuRankings');
const gpuGuidance = document.querySelector('#gpuGuidance');
const gpuUpdatedAt = document.querySelector('#gpuUpdatedAt');
const modelRankings = document.querySelector('#modelRankings');
const modelGuidance = document.querySelector('#modelGuidance');
const modelUpdatedAt = document.querySelector('#modelUpdatedAt');
const modelSourceLabel = document.querySelector('#modelSourceLabel');
const modelSourceText = document.querySelector('#modelSourceText');
const modelSourceChips = document.querySelector('#modelSourceChips');

const formatter = new Intl.NumberFormat('zh-CN');

function formatDate(value) {
  if (!value) return '未知时间';
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function pickChineseText(...values) {
  const texts = values.filter(Boolean);
  return texts.find((value) => /[\u3400-\u9fff]/.test(value)) || texts[0] || '';
}

function formatShortDate(value) {
  if (!value) return '未知日期';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(value));
}

function renderFrontierReleases(frontierData) {
  frontierGrid.replaceChildren();
  const groups = Array.isArray(frontierData?.groups) ? frontierData.groups : [];
  const totalItems = groups.reduce((sum, group) => sum + (group.items?.length || 0), 0);
  const perOrg = frontierData?.perOrgLimit || 3;

  frontierMeta.textContent = totalItems > 0 ? `共 ${totalItems} 条 · 每家最新 ${perOrg} 条` : `每家最新 ${perOrg} 条`;
  frontierEmptyState.hidden = totalItems > 0;

  for (const group of groups) {
    const card = document.createElement('article');
    card.className = `frontier-card frontier-card--${group.id || 'default'}`;

    const header = document.createElement('header');
    header.className = 'frontier-header';

    const titleWrap = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = group.name;

    const desc = document.createElement('p');
    desc.className = 'frontier-desc';
    desc.textContent = group.description || '';
    titleWrap.append(heading, desc);

    const linksWrap = document.createElement('div');
    linksWrap.className = 'frontier-links';
    const links = Array.isArray(group.links) && group.links.length > 0
      ? group.links
      : group.homepage
        ? [{ label: '官方入口', url: group.homepage }]
        : [];

    for (const entry of links) {
      const anchor = document.createElement('a');
      anchor.href = entry.url;
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      anchor.textContent = `${entry.label} ↗`;
      linksWrap.append(anchor);
    }

    header.append(titleWrap, linksWrap);

    const itemsList = document.createElement('ul');
    itemsList.className = 'frontier-list';

    if (!group.items || group.items.length === 0) {
      const emptyItem = document.createElement('li');
      emptyItem.className = 'frontier-empty-item';
      emptyItem.textContent = '本次暂未抓取到最新更新，可点击上方官方入口查看。';
      itemsList.append(emptyItem);
    } else {
      for (const item of group.items) {
        const li = document.createElement('li');
        li.className = 'frontier-item';

        const metaRow = document.createElement('div');
        metaRow.className = 'frontier-item-meta';

        const dateSpan = document.createElement('span');
        dateSpan.className = 'frontier-date';
        dateSpan.textContent = formatShortDate(item.publishedAt);
        metaRow.append(dateSpan);

        if (item.tag) {
          const tagSpan = document.createElement('span');
          tagSpan.className = 'frontier-tag';
          tagSpan.textContent = item.tag;
          metaRow.append(tagSpan);
        }

        const link = document.createElement('a');
        link.className = 'frontier-item-title';
        link.href = item.link;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = pickChineseText(item.titleZh, item.title, item.titleOriginal);

        li.append(metaRow, link);

        const summaryText = pickChineseText(item.summaryZh, item.summary, item.summaryOriginal);
        if (summaryText) {
          const summary = document.createElement('p');
          summary.className = 'frontier-item-summary';
          summary.textContent = summaryText;
          li.append(summary);
        }

        itemsList.append(li);
      }
    }

    card.append(header, itemsList);
    frontierGrid.append(card);
  }
}

function renderNews(items) {
  list.replaceChildren();
  count.textContent = `${items.length} / 10`;
  emptyState.hidden = items.length > 0;

  for (const item of items) {
    const card = document.createElement('li');
    card.className = 'news-card';

    const title = document.createElement('a');
    title.href = item.link;
    title.target = '_blank';
    title.rel = 'noreferrer';
    title.textContent = pickChineseText(item.titleZh, item.title, item.titleOriginal);

    const byline = document.createElement('div');
    byline.className = 'byline';
    const categoryLabel = item.category ? `${item.category} · ` : '';
    byline.textContent = `${categoryLabel}${item.source} · ${formatDate(item.publishedAt)}`;

    const summary = document.createElement('p');
    summary.className = 'summary';
    summary.textContent = pickChineseText(item.summaryZh, item.summary, item.summaryOriginal) || '暂无摘要。';

    card.append(title, byline, summary);
    list.append(card);
  }
}

function renderSources(items) {
  const wrapper = document.createElement('div');
  wrapper.className = 'source-grid';

  for (const source of items) {
    const link = document.createElement('a');
    link.href = source.homepage;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = source.category ? `${source.category} · ${source.name}` : source.name;
    wrapper.append(link);
  }

  sources.replaceChildren(wrapper);
}

function activateTab(targetId) {
  for (const button of tabButtons) {
    const isActive = button.dataset.tabTarget === targetId;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  }

  for (const panel of tabPanels) {
    panel.classList.toggle('active', panel.id === targetId);
  }
}

function renderRankings(container, rankings) {
  container.replaceChildren();

  for (const group of rankings) {
    const section = document.createElement('section');
    section.className = 'ranking-section';

    const title = document.createElement('div');
    title.className = 'ranking-title';

    const heading = document.createElement('h3');
    heading.textContent = group.title;

    const description = document.createElement('span');
    description.textContent = group.description;

    title.append(heading, description);

    const list = document.createElement('ol');
    list.className = 'gpu-list';

    for (const item of group.items) {
      const row = document.createElement('li');
      row.className = 'gpu-row';

      const meta = document.createElement('div');
      meta.className = 'gpu-meta';

      const name = document.createElement('strong');
      name.textContent = `${item.rank}. ${item.name}`;

      const role = document.createElement('span');
      role.textContent = item.bestFor;

      meta.append(name, role);

      const specs = document.createElement('dl');
      specs.className = 'specs';
      for (const spec of item.specs) {
        const term = document.createElement('dt');
        term.textContent = spec.label;
        const detail = document.createElement('dd');
        detail.textContent = spec.value;
        specs.append(term, detail);
      }

      const reason = document.createElement('p');
      reason.className = 'gpu-reason';
      reason.textContent = item.reason;

      row.append(meta, specs, reason);
      list.append(row);
    }

    section.append(title, list);
    container.append(section);
  }
}

function renderGuidance(container, guidance) {
  container.replaceChildren();

  for (const item of guidance) {
    const card = document.createElement('article');
    card.className = 'guidance-card';

    const title = document.createElement('h3');
    title.textContent = item.title;

    const text = document.createElement('p');
    text.textContent = item.text;

    const chips = document.createElement('div');
    chips.className = 'chip-row';
    for (const choice of item.choices) {
      const chip = document.createElement('span');
      chip.textContent = choice;
      chips.append(chip);
    }

    card.append(title, text, chips);
    container.append(card);
  }
}

function renderSourceInfo(label, text, chips) {
  modelSourceLabel.textContent = label || '公开资料';
  modelSourceText.textContent = text || '';
  modelSourceChips.replaceChildren();

  for (const chipText of chips || []) {
    const chip = document.createElement('span');
    chip.textContent = chipText;
    modelSourceChips.append(chip);
  }
}

async function loadNews() {
  try {
    const response = await fetch('./data/news.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('news.json not found');

    const data = await response.json();
    updatedAt.textContent = `更新时间：${formatDate(data.updatedAt)}`;
    renderFrontierReleases(data.frontierReleases);
    renderNews(data.items || []);
    renderSources(data.sources || []);
  } catch {
    updatedAt.textContent = '尚未生成数据';
    renderFrontierReleases(null);
    renderNews([]);
    renderSources([]);
  }
}

async function loadGpuRanking() {
  try {
    const response = await fetch('./data/gpu-ranking.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('gpu-ranking.json not found');

    const data = await response.json();
    gpuUpdatedAt.textContent = `更新：${data.updatedAt} · ${formatter.format(data.itemsCount)} 款 GPU`;
    renderRankings(gpuRankings, data.rankings || []);
    renderGuidance(gpuGuidance, data.guidance || []);
  } catch {
    gpuUpdatedAt.textContent = '排名数据暂不可用';
    renderRankings(gpuRankings, []);
    renderGuidance(gpuGuidance, []);
  }
}

async function loadModelRanking() {
  try {
    const response = await fetch('./data/model-ranking.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('model-ranking.json not found');

    const data = await response.json();
    modelUpdatedAt.textContent = `更新：${data.updatedAt} · ${formatter.format(data.itemsCount)} 个模型`;
    renderSourceInfo(data.sourceLabel, data.sourceText, data.sourceChips);
    renderRankings(modelRankings, data.rankings || []);
    renderGuidance(modelGuidance, data.guidance || []);
  } catch {
    modelUpdatedAt.textContent = '模型排名暂不可用';
    renderSourceInfo('公开资料', '当前无法加载模型榜单来源说明。', []);
    renderRankings(modelRankings, []);
    renderGuidance(modelGuidance, []);
  }
}

refreshButton.addEventListener('click', () => {
  window.location.reload();
});

for (const button of tabButtons) {
  button.addEventListener('click', () => {
    activateTab(button.dataset.tabTarget);
  });
}

loadNews();
loadGpuRanking();
loadModelRanking();
