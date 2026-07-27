// Kun/Tun rejimini boshqarish
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    if(currentTheme === 'light') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerText = '☀️'; // Qorong'i rejimga o'tganda quyosh chiqadi
    } else {
        document.body.setAttribute('data-theme', 'light');
        themeToggle.innerText = '🌙'; // Yorug' rejimda oy chiqadi
    }
});

// Darslar bazasi - HTML teglar bilan bezatilgan
const courseData = [
    {
        title: "1-dars: JavaScriptga kirish",
        file: "script.js",
        description: `
            <p>JavaScript dasturlash tilida ekranga (konsolga) ma'lumot chiqarish uchun <strong>console.log()</strong> buyrug'idan foydalanamiz.</p>
            <br>
            <p>Misol uchun:</p>
            <div class="code-example">
                console.log("Assalomu alaykum!");<br>
                console.log(2024);
            </div>
            <br>
            <p><strong>Vazifa:</strong> Pastdagi oynaga o'z ismingiz va yoshingizni chiqaring va 'Run Code' tugmasini bosing.</p>
        `,
        defaultCode: "// Kodingizni shu yerga yozing\nconsole.log('Men dasturlashni o\\'rganyapman!');"
    },
    {
        title: "2-dars: O'zgaruvchilar (let, const)",
        file: "variables.js",
        description: `
            <p>O'zgaruvchilar - bu ma'lumotlarni saqlash uchun xotiradagi "quti"lar hisoblanadi.</p>
            <p><strong>let</strong> - qiymati keyinchalik o'zgartirilishi mumkin bo'lgan o'zgaruvchilar uchun.</p>
            <p><strong>const</strong> - qiymati o'zgarmas ma'lumotlar uchun.</p>
            <div class="code-example">
                let yosh = 20;<br>
                yosh = 21; // Mumkin<br><br>
                const ism = 'Sardor';<br>
                // ism = 'Alisher'; // Xato beradi, chunki u const!
            </div>
            <p><strong>Vazifa:</strong> 'const' orqali tug'ilgan yilingizni, 'let' orqali esa hozirgi yoshingizni saqlang va ekranga chiqaring.</p>
        `,
        defaultCode: "let yosh = 20;\nconst ism = 'Sardor';\n\nconsole.log('Mening ismim ' + ism + ', yoshim ' + yosh + ' da.');"
    },
    {
        title: "3-dars: Matematik amallar",
        file: "math.js",
        description: `
            <p>JavaScriptda raqamlar bilan matematik amallarni bajarish juda oson. Biz +, -, *, / belgilari orqali ishlashimiz mumkin.</p>
            <div class="code-example">
                let a = 10;<br>
                let b = 5;<br>
                console.log("Yig'indi: ", a + b); // 15<br>
                console.log("Ko'paytma: ", a * b); // 50
            </div>
            <p><strong>Vazifa:</strong> Ikkita o'zgaruvchi yarating va ularning bo'linmasini ( / ) hisoblab ekranga chiqaring.</p>
        `,
        defaultCode: "let a = 15;\nlet b = 5;\n\nconsole.log('Qo\\'shish: ', a + b);\nconsole.log('Ayirish: ', a - b);"
    }
];

let currentLessonIndex = 0;

function renderLessonList() {
    const listElement = document.getElementById("lessonList");
    listElement.innerHTML = ""; 

    courseData.forEach((lesson, index) => {
        const li = document.createElement("li");
        li.className = `lesson-item ${index === currentLessonIndex ? 'active' : ''}`;
        li.onclick = () => selectLesson(index);

        li.innerHTML = `
            <div class="lesson-icon">{ }</div>
            <div class="lesson-info">
                <h4>${lesson.title.split(":")[0]}</h4>
                <span>Amaliyot</span>
            </div>
        `;
        listElement.appendChild(li);
    });
}

function selectLesson(index) {
    currentLessonIndex = index;
    const lesson = courseData[index];

    document.getElementById("lessonTitle").innerText = lesson.title;
    document.getElementById("lessonDesc").innerHTML = lesson.description;
    document.getElementById("fileName").innerText = lesson.file;
    
    document.getElementById("codeEditor").value = lesson.defaultCode;
    document.getElementById("consoleOutput").innerText = "Natijani ko'rish uchun 'Run Code' tugmasini bosing...";

    const items = document.querySelectorAll(".lesson-item");
    items.forEach(item => item.classList.remove("active"));
    items[index].classList.add("active");
}

document.addEventListener("DOMContentLoaded", () => {
    renderLessonList();
    selectLesson(0); 
});

window.runCode = function() {
    const code = document.getElementById('codeEditor').value;
    const output = document.getElementById('consoleOutput');
    
    // Konsolni tozalash va tayyorlash
    output.innerHTML = "<span style='color: #888;'>Bajarilmoqda...</span>";
    
    let logs = [];
    const originalLog = console.log;

    // console.log natijalarini ushlash
    console.log = (...args) => {
        logs.push(args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : arg
        ).join(" "));
        originalLog.apply(console, args);
    };

    try {
        // Kodni ishga tushirish
        new Function(code)();
        
        // Natija oynasiga chiqarish
        if (logs.length > 0) {
            output.innerHTML = logs.map(line => `<div><span style="color: #00ff00;">></span> ${line}</div>`).join("");
        } else {
            output.innerHTML = "<div style='color: #00f0ff;'>✔ Kod muvaffaqiyatli bajarildi, lekin console.log ishlatilmadi.</div>";
        }
    } catch (err) {
        // Xatolikni qizil rangda ko'rsatish
        output.innerHTML = `<div style="color: #ff4444; background: rgba(255,68,68,0.1); padding: 10px; border-radius: 5px;">
            <strong>❌ Xatolik yuz berdi:</strong><br>${err.message}
        </div>`;
    }

    console.log = originalLog; // Log-ni asl holiga qaytarish
};

// Konsolni tozalash funksiyasi
window.clearConsole = function() {
    document.getElementById('consoleOutput').innerText = "Terminal tozalandi. Yangi kodni kiritishingiz mumkin...";
};