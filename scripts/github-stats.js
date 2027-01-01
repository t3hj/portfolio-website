/* Public GitHub profile data; no credentials are used in the browser. */
(() => {
  const section = document.querySelector('[data-github-stats]');
  if (!section) return;
  const status = section.querySelector('[data-github-status]');
  const recent = section.querySelector('[data-github-recent]');
  const cacheKey = 'portfolio:github:t3hj:v2';
  const ttl = 15 * 60 * 1000;
  // Cached data is untrusted input on the next visit: a future
  // savedAt would render as fresh forever, and a repo name like
  // ".." would turn the recent list into a link off the profile.
  const valid = (data) => data && Number.isFinite(data.savedAt) && data.savedAt > 0
    && data.savedAt <= Date.now()
    && ['repos', 'stars', 'forks', 'followers'].every(key => Number.isSafeInteger(data[key]) && data[key] >= 0)
    && Array.isArray(data.recent) && data.recent.length <= 3
    // Three recent repos beside a total of zero, or the same repo
    // listed twice, is a cache no fetch ever wrote.
    && data.recent.length <= data.repos
    && new Set(data.recent.map(repo => repo && typeof repo.name === 'string'
      ? repo.name.toLowerCase() : repo && repo.name)).size === data.recent.length
    && data.recent.every(repo => repo && typeof repo.name === 'string'
      // GitHub names may start with a dot (.github is the profile
      // repo); requiring a letter or digit first rejected the whole
      // stats payload whenever it was among the three most recent.
      && /^(?!\.+$)[A-Za-z0-9._-]{1,100}$/.test(repo.name)
      && typeof repo.description === 'string' && repo.description.length <= 500
      && typeof repo.language === 'string' && repo.language.length <= 100
      // Bidi overrides, invisible marks (zero-width, variation
      // selectors, deprecated format marks, LRM/RLM,
      // Arabic letter mark, soft hyphen, BOM) and control
      // characters in a cached
      // description reorder the rendered text into wording the
      // repo never wrote; a cache carrying them is not one a
      // fetch here would write.
      && !/[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u180e\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff\ufff9-\ufffb\u{e0001}\u{e0020}-\u{e007f}\u{e0100}-\u{e01ef}]/u.test(repo.description + repo.language));
  // Fit text to a UTF-16 length limit without splitting a
  // surrogate pair: slicing 500 code points of emoji produced a
  // 1000-unit string the cache shape then rejected, blanking
  // every statistic over one repo description.
  const fit = (text, limit) => {
    let out = '';
    // Strip bidi/control characters at the source so the cache
    // shape above never has to reject a real fetch over them.
    for (const ch of text.replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u180e\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff\ufff9-\ufffb\u{e0001}\u{e0020}-\u{e007f}\u{e0100}-\u{e01ef}]/gu, ' ')) {
      if (out.length + ch.length > limit) break;
      out += ch;
    }
    return out;
  };
  const timeLabel = (value) => new Date(value).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'});
  const render = (data, mode = 'fresh') => {
    for (const key of ['repos', 'stars', 'forks', 'followers']) {
      section.querySelector('[data-github-' + key + ']').textContent = data[key].toLocaleString();
    }
    recent.replaceChildren();
    for (const repo of data.recent) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'https://github.com/t3hj/' + encodeURIComponent(repo.name);
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = repo.name;
      item.appendChild(link);
      if (repo.language) {
        const language = document.createElement('span');
        language.className = 'github-repo-language';
        language.textContent = repo.language;
        item.appendChild(language);
      }
      if (repo.description) {
        const description = document.createElement('p');
        description.textContent = repo.description;
        item.appendChild(description);
      }
      recent.appendChild(item);
    }
    if (!data.recent.length) {
      const item = document.createElement('li');
      item.textContent = 'Explore my repositories on GitHub.';
      recent.appendChild(item);
    }
    // The label says only what happened: a fresh fetch is
    // "saved" only when the save landed, young saved data says
    // when it refreshes, and old saved data shown after a
    // failed refresh says the refresh failed instead of
    // pretending it is still under 15 minutes old.
    status.textContent = mode === 'fresh' || mode === 'fresh-saved'
      ? 'Updated ' + timeLabel(data.savedAt)
        + (mode === 'fresh-saved' ? ' · Saved for 15 minutes.' : '')
      : 'Showing saved data from ' + timeLabel(data.savedAt)
        + (mode === 'stale'
          ? '. Live data could not be loaded just now.'
          : '. It refreshes on a later visit once it is 15 minutes old.');
    section.setAttribute('aria-busy', 'false');
  };
  const request = async (url, signal) => {
    const response = await fetch(url, {
      headers: {Accept: 'application/vnd.github+json'},
      signal,
      credentials: 'omit'
    });
    if (!response.ok) throw new Error('GitHub request failed: ' + response.status);
    return response.json();
  };
  const load = async () => {
    let cached;
    try { cached = JSON.parse(localStorage.getItem(cacheKey)); } catch {}
    if (!valid(cached)) cached = null;
    if (cached && Date.now() - cached.savedAt >= 0 && Date.now() - cached.savedAt < ttl) {
      // Saved minutes ago is not a fresh update: label it as saved.
      render(cached, 'saved');
      return;
    }
    section.setAttribute('aria-busy', 'true');
    status.textContent = 'Loading public data from GitHub…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const [user, firstPage] = await Promise.all([
        request('https://api.github.com/users/t3hj', controller.signal),
        request('https://api.github.com/users/t3hj/repos?per_page=100&type=owner&sort=pushed&page=1', controller.signal)
      ]);
      if (!Number.isSafeInteger(user.public_repos) || user.public_repos < 0 || !Number.isSafeInteger(user.followers) || user.followers < 0 || !Array.isArray(firstPage)) {
        throw new Error('Invalid GitHub response');
      }
      let repos = [...firstPage];
      let page = firstPage;
      for (let number = 2; page.length === 100; number += 1) {
        if (number > 20) throw new Error('Repository pagination limit reached');
        page = await request('https://api.github.com/users/t3hj/repos?per_page=100&type=owner&sort=pushed&page=' + number, controller.signal);
        if (!Array.isArray(page)) throw new Error('Invalid repository response');
        repos.push(...page);
      }
      repos = [...new Map(repos.map(repo => [repo.id, repo])).values()];
      if (repos.length !== user.public_repos || repos.some(repo =>
        !Number.isSafeInteger(repo.stargazers_count) || repo.stargazers_count < 0
        || !Number.isSafeInteger(repo.forks_count) || repo.forks_count < 0)) {
        throw new Error('Incomplete repository totals');
      }
      const data = {
        savedAt: Date.now(),
        repos: user.public_repos,
        followers: user.followers,
        // Stars and forks on a forked repository belong to the
        // upstream project, not to this account's work: summing
        // every owned repo printed them as stars received here.
        stars: repos.filter(repo => !repo.fork)
          .reduce((sum, repo) => sum + repo.stargazers_count, 0),
        forks: repos.filter(repo => !repo.fork)
          .reduce((sum, repo) => sum + repo.forks_count, 0),
        // One repo whose name the cache shape cannot carry must
        // not blank every statistic, the same reason descriptions
        // are trimmed below instead of failing validation.
        recent: repos.filter(repo => !repo.fork && !repo.archived
            && typeof repo.name === 'string'
            && /^(?!\.+$)[A-Za-z0-9._-]{1,100}$/.test(repo.name))
          // A push dated in the future is not the latest push.
          .sort((a, b) => Math.min(Date.parse(b.pushed_at) || 0, Date.now())
            - Math.min(Date.parse(a.pushed_at) || 0, Date.now()))
          .slice(0, 3).map(repo => ({
            // Trim to the cached shape instead of letting one long
            // description fail validation for every statistic.
            name: repo.name,
            description: typeof repo.description === 'string' ? fit(repo.description, 500) : '',
            language: typeof repo.language === 'string' ? fit(repo.language, 100) : ''
          }))
      };
      if (!valid(data)) throw new Error('Invalid statistics');
      let savedOk = false;
      try { localStorage.setItem(cacheKey, JSON.stringify(data)); savedOk = true; } catch {}
      render(data, savedOk ? 'fresh-saved' : 'fresh');
    } catch {
      if (cached) render(cached, 'stale');
      else {
        status.textContent = 'Live stats are temporarily unavailable. View the latest numbers on my GitHub profile.';
        recent.replaceChildren();
        section.setAttribute('aria-busy', 'false');
      }
    } finally {
      clearTimeout(timeout);
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); load(); }
    }, {rootMargin: '300px'});
    observer.observe(section);
  } else load();
})();
