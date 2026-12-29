// Events page: month calendar and event details dialog.
(function () {
  'use strict';

  const grid = document.getElementById('calendar-grid');
  const heading = document.getElementById('current-month');
  const dialog = document.getElementById('event-modal');
  const dialogBody = document.getElementById('modal-body');
  if (!grid || !heading || !dialog || !dialogBody) return;

  // To add an event, copy a block below. Months count from 0 (January = 0).
  // endDate is optional and makes the event show on every day it runs.
  const events = [
    {
      id: 'town-hall',
      date: new Date(2025, 7, 11), // August 11, 2025
      title: 'Town Hall Meeting',
      time: '7:00 PM - 9:00 PM',
      location: 'Monrovia Community Center',
      address: 'Main Street, Monrovia, IN',
      description: 'Join us for a comprehensive community meeting where we\'ll discuss the proposed data center development, its potential impacts on our community, and how we can work together to stop it.',
      agenda: [
        'Overview of the proposed data center project',
        'Environmental and community impact discussion',
        'Legal action update',
        'How to get involved in the fight',
        'Q&A session'
      ],
      contact: 'For more information, email info@protectmorgancounty.org',
      className: 'critical'
    },
    {
      id: 'community-protest',
      date: new Date(2025, 7, 20), // August 20, 2025
      title: 'Community Protest',
      time: '5:30 PM - 7:00 PM',
      location: 'Town Square',
      address: 'Downtown Monrovia, IN',
      description: 'A peaceful demonstration to show our unified opposition to the data center development. Bring signs, bring friends, and bring your voice.',
      agenda: [
        'Peaceful demonstration',
        'Community speakers',
        'Sign-making station available',
        'Petition signing',
        'Media interviews'
      ],
      contact: 'Contact info@protectmorgancounty.org to volunteer or for questions',
      className: 'urgent'
    },
    {
      id: 'petition-signing',
      date: new Date(2025, 7, 23), // August 23, 2025
      title: 'Petition Signing',
      time: 'All Day - Various Locations',
      location: 'Multiple Locations',
      address: 'Check Facebook for specific locations',
      description: 'Help us reach our signature goal! We\'ll be at various locations throughout the day collecting signatures from community members.',
      agenda: [
        'Morning: Grocery store locations',
        'Afternoon: Community centers',
        'Evening: Residential canvassing',
        'Online petition promotion',
        'Volunteer coordination'
      ],
      contact: 'Sign up to help at info@protectmorgancounty.org',
      className: 'urgent'
    },
    {
      id: 'monrovia-festival',
      date: new Date(2025, 8, 5), // September 5, 2025
      endDate: new Date(2025, 8, 7), // September 7, 2025
      title: 'Monrovia Festival',
      time: 'Weekend Event',
      location: 'Monrovia Festival Grounds',
      address: 'Visit our booth for exact location',
      description: 'We\'ll have an information booth at the Monrovia Festival to educate residents about the data center risks and gather support.',
      agenda: [
        'Educational materials and displays',
        'Petition signing',
        'Volunteer recruitment',
        'Community discussion',
        'Family-friendly activities'
      ],
      contact: 'Volunteer to help at our booth: info@protectmorgancounty.org',
      external: 'https://www.monroviafestival.com/monrovia-festival.html',
      className: 'partner'
    },
    {
      id: 'street-fair',
      date: new Date(2025, 8, 20), // September 20, 2025
      title: 'Mooresville Street Fair',
      time: 'All Day',
      location: 'Downtown Mooresville',
      address: 'Main Street, Mooresville, IN',
      description: 'Community outreach at the Mooresville Street Fair to inform residents about the data center impacts.',
      agenda: [
        'Information booth',
        'Community education',
        'Petition signatures',
        'Local business outreach',
        'Networking with residents'
      ],
      contact: 'Get involved: info@protectmorgancounty.org',
      className: 'urgent'
    },
    {
      id: 'action-rally',
      date: new Date(2025, 8, 24), // September 24, 2025
      title: 'Action Rally',
      time: '6:00 PM - 8:00 PM',
      location: 'Monrovia Community Center',
      address: 'Main Street, Monrovia, IN',
      description: 'Final mobilization rally before critical decision meetings. This is our call to action!',
      agenda: [
        'Motivational speakers',
        'Action plan presentation',
        'Volunteer assignments',
        'Final petition push',
        'Preparation for upcoming votes'
      ],
      contact: 'This is critical - be there! info@protectmorgancounty.org',
      className: 'critical'
    }
  ];

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const CELLS = 42; // 6 weeks
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastDay = (event) => event.endDate || event.date;

  // Open on the month of the next event, or on this month when nothing is scheduled.
  const nextEvent = events
    .filter((event) => lastDay(event) >= today)
    .sort((a, b) => a.date - b.date)[0];
  const start = nextEvent && nextEvent.date > today ? nextEvent.date : today;
  let year = start.getFullYear();
  let month = start.getMonth();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function dayCell(date) {
    const cell = el('div', 'calendar-day');
    const inMonth = date.getMonth() === month;
    if (!inMonth) cell.classList.add('other-month');
    if (date.getTime() === today.getTime()) {
      cell.classList.add('today');
      cell.setAttribute('aria-current', 'date');
    }
    cell.append(el('div', 'day-number', date.getDate()));

    if (inMonth) {
      events
        .filter((event) => event.date <= date && date <= lastDay(event))
        .forEach((event) => {
          const button = el('button', `event-dot ${event.className || ''}`, event.title);
          button.type = 'button';
          button.addEventListener('click', () => showEvent(event));
          cell.append(button);
        });
    }
    return cell;
  }

  function render() {
    const first = new Date(year, month, 1);
    heading.textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const cells = DAY_NAMES.map((name) => el('div', 'day-header', name));
    for (let i = 0; i < CELLS; i += 1) {
      cells.push(dayCell(new Date(year, month, 1 - first.getDay() + i)));
    }
    grid.replaceChildren(...cells);
  }

  function changeMonth(step) {
    const target = new Date(year, month + step, 1);
    year = target.getFullYear();
    month = target.getMonth();
    render();
  }

  function detail(label, value) {
    const line = el('p');
    line.append(el('strong', '', `${label}:`), ` ${value}`);
    return line;
  }

  function link(text, href, className) {
    const anchor = el('a', className, text);
    anchor.href = href;
    if (href.startsWith('http')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    return anchor;
  }

  function group(className, ...children) {
    const node = el('div', className);
    node.append(...children);
    return node;
  }

  function showEvent(event) {
    const format = (date) => date.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    const when = event.endDate ? `${format(event.date)} – ${format(event.endDate)}` : format(event.date);
    const title = el('h2', '', event.title);
    title.id = 'event-modal-title';
    const agenda = el('ul');
    agenda.append(...event.agenda.map((item) => el('li', '', item)));

    dialogBody.replaceChildren(
      title,
      group('event-info', detail('Date', when), detail('Time', event.time),
        detail('Location', event.location), detail('Address', event.address)),
      group('event-description', el('h3', '', 'About This Event'), el('p', '', event.description)),
      group('event-agenda', el('h3', '', 'What to Expect'), agenda),
      group('event-contact', detail('Contact', event.contact))
    );
    if (event.external) {
      dialogBody.append(group('event-external', link('Visit Official Event Page', event.external, 'button')));
    }
    dialogBody.append(group('event-actions',
      link('Sign Petition', 'https://www.change.org/p/stop-the-data-center-monrovia', 'button'),
      link('Contact Us', 'mailto:info@protectmorgancounty.org', 'button button--outline')));
    dialog.showModal(); // traps focus, closes on Escape and returns focus to the event
  }

  document.getElementById('previous-month').addEventListener('click', () => changeMonth(-1));
  document.getElementById('next-month').addEventListener('click', () => changeMonth(1));
  dialog.querySelector('.modal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  render();
})();
