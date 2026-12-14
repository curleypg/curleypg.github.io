// Square of the Day helpers. The data is in bonus-squares.js.
const bonus = {
  // First day of gameplay. The banner stays hidden before this date.
  gameStart: '12/9/2026',

  // Convert 'M/D/YYYY' or a Date to 'YYYY-MM-DD'. Returns '' if not valid.
  dateKey(value) {
    let y, m, d;
    if (value instanceof Date) {
      [y, m, d] = [value.getFullYear(), value.getMonth() + 1, value.getDate()];
    } else {
      [m, d, y] = String(value || '').trim().split('/').map(Number);
    }
    if (!y || !m || !d) {
      return '';
    }
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  },

  normalizeSquare(value) {
    return String(value || '').trim().toUpperCase();
  },

  // Return the records that have a square. Empty squares mean no bonus.
  active() {
    return bonusSquares.filter(b => this.normalizeSquare(b.square) !== '');
  },

  // Return the bonus record for a date, or undefined.
  forDate(value) {
    const key = this.dateKey(value);
    return this.active().find(b => key !== '' && this.dateKey(b.date) === key);
  },

  // True if the submission is approved and Bonus Approved on a day with a bonus square.
  // The submissions have no Square column, so the reviewer's Bonus Approved mark decides.
  isBonus(sub) {
    return sub['Approved'] === 'y' && sub['Bonus Approved'] === 'y' &&
      this.forDate(sub['Activity date']) !== undefined;
  },

  formatDate(value) {
    const [y, m, d] = this.dateKey(value).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  },

  // Write the Square of the Day banner into the element with this id.
  render(id) {
    const el = document.getElementById(id);
    if (!el) {
      return;
    }
    const todayKey = this.dateKey(new Date());
    el.hidden = todayKey < this.dateKey(this.gameStart);
    if (el.hidden) {
      return;
    }
    const today = this.forDate(new Date());
    const earlier = this.active()
      .filter(b => this.dateKey(b.date) < todayKey)
      .sort((a, b) => this.dateKey(a.date).localeCompare(this.dateKey(b.date)));

    const main = document.createElement('p');
    if (today) {
      const square = document.createElement('strong');
      square.textContent = this.normalizeSquare(today.square);
      main.append('🎯 Square of the Day: ', square,
        '. Complete the challenge on this square of your card today to get a bonus.');
    } else {
      main.textContent = '🎯 No Square of the Day yet today. Watch the event channel in Discord.';
    }
    el.replaceChildren(main);

    if (earlier.length > 0) {
      const list = document.createElement('p');
      list.textContent = 'Earlier bonus squares: ' + earlier
        .map(b => `${this.formatDate(b.date)}: ${this.normalizeSquare(b.square)}`)
        .join(', ') + '.';
      el.append(list);
    }
  }
};
