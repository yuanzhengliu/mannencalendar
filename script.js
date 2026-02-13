window.addEventListener('load', () => {
    // --- Tab Switching ---
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to the clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(button.dataset.tab).classList.add('active');
        });
    });

    const calendarGrid = document.getElementById('calendar-grid');
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    const prevYearBtn = document.getElementById('prev-year');
    const nextYearBtn = document.getElementById('next-year');
    const thisYearBtn = document.getElementById('this-year');

    const traditionalMonthNames = ["睦月", "如月", "弥生", "卯月", "皐月", "水無月", "文月", "葉月", "長月", "神無月", "霜月", "師走"];

    let currentYear = new Date().getFullYear();
    let currentMonth = "all";

    function populateYearSelect() {
        const startYear = 1900;
        const endYear = 2050;
        for (let year = startYear; year <= endYear; year++) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
        yearSelect.value = new Date().getFullYear(); // Set the current year as selected
    }

    function generateCalendar(year, monthToShow) {
        yearSelect.value = year;
        monthSelect.value = monthToShow;
        calendarGrid.innerHTML = '';

        let holidayMap = new Map();
        if (typeof holiday_jp_dayjs !== 'undefined') {
            const holidays = holiday_jp_dayjs.between(new Date(year, 0, 1), new Date(year, 11, 31));
            holidayMap = new Map(holidays.map(h => [new Date(h.date).toDateString(), h.name]));
        } else {
            console.error("祝日ライブラリ(holiday-jp-dayjs)の読み込みに失敗しました。ネットワーク接続を確認するか、広告ブロッカーなどの拡張機能を無効にしてから再読み込みしてください。");
        }

        const startMonth = monthToShow === 'all' ? 0 : parseInt(monthToShow);
        const endMonth = monthToShow === 'all' ? 11 : parseInt(monthToShow);

        for (let month = startMonth; month <= endMonth; month++) {
            const monthContainer = document.createElement('div');
            monthContainer.classList.add('month-container');

            const monthHeader = document.createElement('div');
            monthHeader.classList.add('month-header');
            monthHeader.innerHTML = `<h3>${month + 1}月 (${traditionalMonthNames[month]})</h3>`;
            monthContainer.appendChild(monthHeader);
            
            const dayGrid = document.createElement('div');
            dayGrid.classList.add('day-grid');

            const days = ['日', '月', '火', '水', '木', '金', '土'];
            days.forEach(day => {
                const dayHeader = document.createElement('div');
                dayHeader.classList.add('day-header');
                dayHeader.textContent = day;
                if (day === '日') dayHeader.classList.add('sunday');
                if (day === '土') dayHeader.classList.add('saturday');
                dayGrid.appendChild(dayHeader);
            });

            const firstDayOfMonth = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            for (let i = 0; i < firstDayOfMonth; i++) {
                const emptyDiv = document.createElement('div');
                emptyDiv.classList.add('day');
                dayGrid.appendChild(emptyDiv);
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(year, month, day);
                const dayDiv = document.createElement('div');
                dayDiv.classList.add('day');

                const dayOfWeek = date.getDay();
                const holidayName = holidayMap.get(date.toDateString());

                if (dayOfWeek === 0 || holidayName) {
                    dayDiv.classList.add('sunday');
                } else if (dayOfWeek === 6) {
                    dayDiv.classList.add('saturday');
                }

                const dayNumber = document.createElement('span');
                dayNumber.classList.add('day-number');
                dayNumber.textContent = day;
                dayDiv.appendChild(dayNumber);

                if (holidayName) {
                    const holidaySpan = document.createElement('span');
                    holidaySpan.classList.add('holiday-name');
                    holidaySpan.textContent = holidayName;
                    dayDiv.appendChild(holidaySpan);
                }
                
                if (typeof getRokuyou === 'function') {
                    const rokuyouSpan = document.createElement('span');
                    rokuyouSpan.classList.add('rokuyou');
                    rokuyouSpan.textContent = getRokuyou(year, month + 1, day);
                    dayDiv.appendChild(rokuyouSpan);
                }
                
                dayGrid.appendChild(dayDiv);
            }
            
            monthContainer.appendChild(dayGrid);
            calendarGrid.appendChild(monthContainer);
        }
    }
    
    function updateCalendar() {
        currentYear = parseInt(yearSelect.value);
        currentMonth = monthSelect.value;
        generateCalendar(currentYear, currentMonth);
    }

    prevYearBtn.addEventListener('click', () => {
        yearSelect.value = parseInt(yearSelect.value) - 1;
        updateCalendar();
    });

    nextYearBtn.addEventListener('click', () => {
        yearSelect.value = parseInt(yearSelect.value) + 1;
        updateCalendar();
    });
    
    thisYearBtn.addEventListener('click', () => {
        yearSelect.value = new Date().getFullYear();
        updateCalendar();
    });

    yearSelect.addEventListener('change', updateCalendar);
    monthSelect.addEventListener('change', updateCalendar);

    // Initial setup
    populateYearSelect();
    updateCalendar();

    // --- Era Table Generation ---
    const eraTableContainer = document.getElementById('era-table-container');
    const eras = [
        { name: '明治', start: 1868 },
        { name: '大正', start: 1912 },
        { name: '昭和', start: 1926 },
        { name: '平成', start: 1989 },
        { name: '令和', start: 2019 }
    ];

    function generateEraTable() {
        const table = document.createElement('table');
        const thead = document.createElement('thead');
        const tbody = document.createElement('tbody');

        // Header
        const headerRow = document.createElement('tr');
        ['西暦', '和暦', '年'].forEach(text => {
            const th = document.createElement('th');
            th.textContent = text;
            headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);

        // Body
        const currentWesternYear = 2030;
        for (let year = eras[0].start; year <= currentWesternYear; year++) {
            let eraName = '';
            let eraYear = 0;

            for (let i = eras.length - 1; i >= 0; i--) {
                if (year >= eras[i].start) {
                    eraName = eras[i].name;
                    eraYear = year - eras[i].start + 1;
                    break;
                }
            }

            const row = document.createElement('tr');
            
            const yearCell = document.createElement('td');
            yearCell.textContent = year;
            row.appendChild(yearCell);

            const eraNameCell = document.createElement('td');
            eraNameCell.textContent = eraName;
            row.appendChild(eraNameCell);

            const eraYearCell = document.createElement('td');
            eraYearCell.textContent = eraYear === 1 ? '元' : eraYear;
            row.appendChild(eraYearCell);
            
            tbody.insertBefore(row, tbody.firstChild); // Insert at the top to show recent years first
        }

        table.appendChild(thead);
        table.appendChild(tbody);
        eraTableContainer.appendChild(table);
    }

    generateEraTable();
});
