document.addEventListener('DOMContentLoaded', () => {
    console.log("Script loaded: v28.4 (New Alarms Added)");

    // --- 0. 定数・設定 ---
    const DB_NAME = 'SleepAIDatabase';
    const DB_VERSION = 1;
    const STORE_NAME = 'customBgmStore';
    let db;

    const safeStorage = {
        getItem: (key) => {
            try { return localStorage.getItem(key); } catch (e) { return null; }
        },
        setItem: (key, value) => {
            try { localStorage.setItem(key, value); } catch (e) { }
        }
    };

    // 翻訳辞書
    const TRANSLATIONS = {
        ja: { 
            app_title: "睡眠AI", tab_player: "プレーヤー", tab_alarm: "目覚まし", tab_log: "ログ", 
            play_btn: "再生", stop_btn: "全停止", select_bgm_msg: "BGMを選択してください",
            mood_label: "今の気分は？", mood_calm: "リラックス", mood_anxious: "ちょっと不安", mood_tired: "疲れている",
            goal_label: "目的は？", goal_deep: "深く眠りたい", goal_nap: "仮眠したい", goal_meditation: "瞑想したい",
            btn_ai_recommend: "AIにBGMを選んでもらう",
            timer_label: "スリープタイマー", timer_off: "OFF", timer_15: "15分", timer_30: "30分", timer_60: "60分",
            btn_select_bgm: "BGMを選ぶ", alarm_list_title: "アラームリスト",
            sleep_record_title: "睡眠時間の記録", btn_sleep: "寝る", msg_sleep_guide: "「寝る」ボタンを押して計測を開始します。",
            btn_wake: "起きる",
            analysis_title: "睡眠の分析", graph_trend: "睡眠の推移", graph_weekly: "曜日ごとの平均睡眠時間", ranking_title: "よく眠れたBGM",
            log_title: "睡眠ログ", btn_reset_log: "全ログをリセット",
            library_title: "BGMを選ぶ", btn_add_music: "+ 自分の曲を追加", btn_edit: "編集", btn_done: "完了", btn_back_player: "プレーヤーに戻る",
            msg_del_confirm: "削除しますか？",
            alert_plz_select: "ライブラリからBGMを選択してください。",
            
            // アラーム音名 (JA)
            sound_ai: "コズミック",
            sound_nature: "サンシャイン",
            sound_marimba: "トロピカル",
            sound_piano: "エレガンス",
            sound_orchestra: "グローリー",
            sound_8bit: "8ビット",
            sound_cyber: "エマージェンシー",
            sound_def: "スタンダード", sound_2: "モーニング", sound_3: "デジタル",

            bgm_night: "静かな夜", bgm_forest: "森のささやき", bgm_wave: "穏やかな波", bgm_rain: "優しい雨音", bgm_fire: "暖かな焚き火",
            bgm_piano: "夜想ピアノ", bgm_white: "ホワイトノイズ", bgm_brown: "ブラウンノイズ", bgm_pink: "ピンクノイズ", bgm_wind: "風の通り道",
            bgm_underwater: "深海の抱擁", bgm_lake: "湖畔のさざなみ", bgm_meditation: "静寂の瞑想", bgm_clock: "古時計の鼓動", bgm_owl: "月夜のフクロウ",
            bgm_thunder: "遠雷の響き", bgm_chime: "縁側の風鈴", bgm_keyboard: "真夜中の執筆", bgm_violin: "星空のバイオリン"
        },
        en: { 
            app_title: "Sleep AI", tab_player: "Player", tab_alarm: "Alarm", tab_log: "History", 
            play_btn: "Play", stop_btn: "Stop", select_bgm_msg: "Select Sound",
            mood_label: "Current Mood?", mood_calm: "Relaxed", mood_anxious: "Anxious", mood_tired: "Tired",
            goal_label: "Goal?", goal_deep: "Deep Sleep", goal_nap: "Quick Nap", goal_meditation: "Meditation",
            btn_ai_recommend: "Ask AI to Pick",
            timer_label: "Sleep Timer", timer_off: "OFF", timer_15: "15 min", timer_30: "30 min", timer_60: "60 min",
            btn_select_bgm: "Select from Library", alarm_list_title: "Alarms",
            sleep_record_title: "Sleep Record", btn_sleep: "Sleep", msg_sleep_guide: "Press Sleep to start tracking.",
            btn_wake: "Wake Up",
            analysis_title: "Analysis", graph_trend: "Sleep Trend", graph_weekly: "Weekly Average", ranking_title: "Top BGM",
            log_title: "Sleep Log", btn_reset_log: "Reset Logs",
            library_title: "Library", btn_add_music: "+ Add Music", btn_edit: "Edit", btn_done: "Done", btn_back_player: "Back to Player",
            msg_del_confirm: "Delete?",
            alert_plz_select: "Please select a BGM from the library.",

            // Alarm Sounds (EN)
            sound_ai: "Cosmic",
            sound_nature: "Sunshine",
            sound_marimba: "Tropical",
            sound_piano: "Elegance",
            sound_orchestra: "Glory",
            sound_8bit: "8-bit",
            sound_cyber: "Emergency",
            sound_def: "Standard", sound_2: "Morning", sound_3: "Digital",

            bgm_night: "Quiet Night", bgm_forest: "Forest Whisper", bgm_wave: "Calm Waves", bgm_rain: "Gentle Rain", bgm_fire: "Bonfire",
            bgm_piano: "Nocturne", bgm_white: "White Noise", bgm_brown: "Brown Noise", bgm_pink: "Pink Noise", bgm_wind: "Windy Path",
            bgm_underwater: "Deep Sea", bgm_lake: "Lakeside", bgm_meditation: "Meditation", bgm_clock: "Old Clock", bgm_owl: "Night Owl",
            bgm_thunder: "Distant Thunder", bgm_chime: "Wind Chime", bgm_keyboard: "Midnight Typing", bgm_violin: "Starry Violin"
        },
        ko: { 
            app_title: "수면 AI", tab_player: "플레이어", tab_alarm: "알람", tab_log: "기록", 
            play_btn: "재생", stop_btn: "정지", select_bgm_msg: "사운드 선택",
            mood_label: "기분은?", mood_calm: "편안함", mood_anxious: "불안", mood_tired: "피곤함",
            goal_label: "목표?", goal_deep: "숙면", goal_nap: "낮잠", goal_meditation: "명상",
            btn_ai_recommend: "AI 추천",
            timer_label: "타이머", timer_off: "꺼짐", timer_15: "15분", timer_30: "30분", timer_60: "60분",
            btn_select_bgm: "목록 선택", alarm_list_title: "알람 목록",
            sleep_record_title: "수면 기록", btn_sleep: "취침", msg_sleep_guide: "버튼을 눌러 시작하세요.",
            btn_wake: "기상",
            analysis_title: "분석", graph_trend: "수면 추이", graph_weekly: "요일별 평균", ranking_title: "베스트 BGM",
            log_title: "로그", btn_reset_log: "초기화",
            library_title: "라이브러리", btn_add_music: "+ 추가", btn_edit: "편집", btn_done: "완료", btn_back_player: "돌아가기",
            msg_del_confirm: "삭제하시겠습니까?",
            alert_plz_select: "라이브러리에서 BGM을 선택해주세요.",

            // Alarm Sounds (KO)
            sound_ai: "코즈믹", sound_nature: "선샤인", sound_marimba: "트로피컬", sound_piano: "엘레강스",
            sound_orchestra: "글로리", sound_8bit: "8비트", sound_cyber: "이머전시",
            sound_def: "스탠다드", sound_2: "모닝", sound_3: "디지털",

            bgm_night: "고요한 밤", bgm_forest: "숲의 속삭임", bgm_wave: "잔잔한 파도", bgm_rain: "부드러운 빗소리", bgm_fire: "따뜻한 모닥불",
            bgm_piano: "야상곡", bgm_white: "화이트 노이즈", bgm_brown: "브라운 노이즈", bgm_pink: "핑크 노이즈", bgm_wind: "바람의 길",
            bgm_underwater: "심해의 포옹", bgm_lake: "호숫가", bgm_meditation: "정적의 명상", bgm_clock: "오래된 시계", bgm_owl: "달밤의 부엉이",
            bgm_thunder: "멀리서 들리는 천둥", bgm_chime: "풍경 소리", bgm_keyboard: "한밤의 타이핑", bgm_violin: "별이 빛나는 밤"
        },
        zh: { 
            app_title: "睡眠AI", tab_player: "播放", tab_alarm: "闹钟", tab_log: "记录", play_btn: "播放", stop_btn: "停止", select_bgm_msg: "请选择助眠音", 
            mood_label: "心情如何？", mood_calm: "放松", mood_anxious: "焦虑", mood_tired: "疲惫", goal_label: "目标？", goal_deep: "深层睡眠", goal_nap: "小睡", goal_meditation: "冥想", 
            btn_ai_recommend: "AI推荐", timer_label: "睡眠定时器", timer_off: "关闭", timer_15: "15分钟", timer_30: "30分钟", timer_60: "60分钟", 
            btn_select_bgm: "选择音乐", alarm_list_title: "闹钟列表", sleep_record_title: "睡眠记录", btn_sleep: "就寝", msg_sleep_guide: "点击按钮开始记录。", 
            btn_wake: "起床", analysis_title: "分析", graph_trend: "睡眠趋势", graph_weekly: "周平均", ranking_title: "最佳音乐", log_title: "历史记录", 
            btn_reset_log: "重置所有", library_title: "媒体库", btn_add_music: "+ 添加", btn_edit: "编辑", btn_done: "完成", btn_back_player: "返回",
            msg_del_confirm: "要删除吗？", alert_plz_select: "请从媒体库选择BGM。",
            
            // Alarm Sounds (ZH)
            sound_ai: "宇宙音", sound_nature: "阳光", sound_marimba: "热带", sound_piano: "优雅",
            sound_orchestra: "荣耀", sound_8bit: "8位", sound_cyber: "紧急",
            sound_def: "标准音", sound_2: "早安", sound_3: "电子音",

            bgm_night: "静谧之夜", bgm_forest: "森林细语", bgm_wave: "平静波浪", bgm_rain: "温柔雨声", bgm_fire: "温暖篝火",
            bgm_piano: "夜曲", bgm_white: "白噪音", bgm_brown: "红噪音", bgm_pink: "粉红噪音", bgm_wind: "风通过道",
            bgm_underwater: "深海拥抱", bgm_lake: "湖畔涟漪", bgm_meditation: "静寂冥想", bgm_clock: "古钟心跳", bgm_owl: "月夜猫头鹰",
            bgm_thunder: "远雷回响", bgm_chime: "缘侧风铃", bgm_keyboard: "午夜写作", bgm_violin: "星空小提琴"
        },
        es: { 
            app_title: "Sueño AI", tab_player: "Sonidos", tab_alarm: "Alarma", tab_log: "Historial", play_btn: "R.ducer", stop_btn: "Parar", select_bgm_msg: "Elige un sonido", 
            mood_label: "¿Estado de ánimo?", mood_calm: "Relajado", mood_anxious: "Ansioso", mood_tired: "Cansado", goal_label: "¿Objetivo?", goal_deep: "Dormir", goal_nap: "Siesta", goal_meditation: "Meditación", 
            btn_ai_recommend: "Recomendación AI", timer_label: "Temporizador", timer_off: "OFF", timer_15: "15 min", timer_30: "30 min", timer_60: "60 min", 
            btn_select_bgm: "Biblioteca", alarm_list_title: "Alarmas", sleep_record_title: "Registro", btn_sleep: "Dormir", msg_sleep_guide: "Pulsa para empezar.", 
            btn_wake: "Despertar", analysis_title: "Análisis", graph_trend: "Tendencia", graph_weekly: "Promedio Semanal", ranking_title: "Top Sonidos", log_title: "Historial", 
            btn_reset_log: "Borrar Todo", library_title: "Biblioteca", btn_add_music: "+ Añadir", btn_edit: "Editar", btn_done: "Listo", btn_back_player: "Volver", 
            msg_del_confirm: "¿Borrar?", alert_plz_select: "Selecciona un sonido de la biblioteca.",
            
            // Alarm Sounds (ES)
            sound_ai: "Cósmico", sound_nature: "Sol", sound_marimba: "Tropical", sound_piano: "Elegancia",
            sound_orchestra: "Gloria", sound_8bit: "8-bit", sound_cyber: "Emergencia",
            sound_def: "Estándar", sound_2: "Mañana", sound_3: "Digital",

            bgm_night: "Noche Tranquila", bgm_forest: "Susurro del Bosque", bgm_wave: "Olas en Calma", bgm_rain: "Lluvia Suave", bgm_fire: "Hoguera",
            bgm_piano: "Nocturno", bgm_white: "Ruido Blanco", bgm_brown: "Ruido Marrón", bgm_pink: "Ruido Rosa", bgm_wind: "Viento",
            bgm_underwater: "Bajo el Agua", bgm_lake: "Lago", bgm_meditation: "Meditación", bgm_clock: "Reloj Antiguo", bgm_owl: "Búho Nocturno",
            bgm_thunder: "Trueno Lejano", bgm_chime: "Campanas de Viento", bgm_keyboard: "Teclado Nocturno", bgm_violin: "Violín Estrellado"
        },
        fr: { 
            app_title: "Sommeil AI", tab_player: "Lecteur", tab_alarm: "Réveil", tab_log: "Journal", play_btn: "Lecture", stop_btn: "Arrêter", select_bgm_msg: "Choisir un son", 
            mood_label: "Humeur ?", mood_calm: "Détendu", mood_anxious: "Anxieux", mood_tired: "Fatigué", goal_label: "Objectif ?", goal_deep: "Sommeil profond", goal_nap: "Sieste", goal_meditation: "Méditation", 
            btn_ai_recommend: "Recommandation IA", timer_label: "Minuterie", timer_off: "OFF", timer_15: "15 min", timer_30: "30 min", timer_60: "60 min", 
            btn_select_bgm: "Bibliothèque", alarm_list_title: "Réveils", sleep_record_title: "Enregistrement", btn_sleep: "Dormir", msg_sleep_guide: "Appuyez pour commencer.", 
            btn_wake: "Réveil", analysis_title: "Analyse", graph_trend: "Tendance", graph_weekly: "Moyenne Hebdo", ranking_title: "Top Sons", log_title: "Journal", 
            btn_reset_log: "Réinitialiser", library_title: "Bibliothèque", btn_add_music: "+ Ajouter", btn_edit: "Modifier", btn_done: "OK", btn_back_player: "Retour", 
            msg_del_confirm: "Supprimer ?", alert_plz_select: "Veuillez choisir un son dans la bibliothèque.",
            
            // Alarm Sounds (FR)
            sound_ai: "Cosmique", sound_nature: "Soleil", sound_marimba: "Tropical", sound_piano: "Élégance",
            sound_orchestra: "Gloire", sound_8bit: "8-bit", sound_cyber: "Urgence",
            sound_def: "Standard", sound_2: "Matin", sound_3: "Numérique",

            bgm_night: "Nuit Calme", bgm_forest: "Forêt", bgm_wave: "Vagues", bgm_rain: "Pluie Douce", bgm_fire: "Feu de Camp",
            bgm_piano: "Piano", bgm_white: "Bruit Blanc", bgm_brown: "Bruit Brun", bgm_pink: "Bruit Rose", bgm_wind: "Vent",
            bgm_underwater: "Sous l'eau", bgm_lake: "Lac", bgm_meditation: "Méditation", bgm_clock: "Horloge", bgm_owl: "Chouette",
            bgm_thunder: "Tonnerre", bgm_chime: "Carillon", bgm_keyboard: "Clavier", bgm_violin: "Violon"
        },
        de: { 
            app_title: "Schlaf AI", tab_player: "Player", tab_alarm: "Wecker", tab_log: "Verlauf", play_btn: "Start", stop_btn: "Stopp", select_bgm_msg: "Sound wählen", 
            mood_label: "Stimmung?", mood_calm: "Entspannt", mood_anxious: "Ängstlich", mood_tired: "Müde", goal_label: "Ziel?", goal_deep: "Tiefschlaf", goal_nap: "Nickerchen", goal_meditation: "Meditation", 
            btn_ai_recommend: "KI-Vorschlag", timer_label: "Timer", timer_off: "AUS", timer_15: "15 Min", timer_30: "30 Min", timer_60: "60 Min", 
            btn_select_bgm: "Bibliothek", alarm_list_title: "Wecker", sleep_record_title: "Aufzeichnung", btn_sleep: "Schlafen", msg_sleep_guide: "Drücken zum Starten.", 
            btn_wake: "Aufwachen", analysis_title: "Analyse", graph_trend: "Trend", graph_weekly: "Wochenschnitt", ranking_title: "Top Sounds", log_title: "Verlauf", 
            btn_reset_log: "Alle Löschen", library_title: "Bibliothek", btn_add_music: "+ Hinzufügen", btn_edit: "Bearbeiten", btn_done: "Fertig", btn_back_player: "Zurück", 
            msg_del_confirm: "Löschen?", alert_plz_select: "Bitte wählen Sie einen Sound aus der Bibliothek.",
            
            // Alarm Sounds (DE)
            sound_ai: "Kosmisch", sound_nature: "Sonne", sound_marimba: "Tropisch", sound_piano: "Eleganz",
            sound_orchestra: "Ruhm", sound_8bit: "8-bit", sound_cyber: "Notfall",
            sound_def: "Standard", sound_2: "Morgen", sound_3: "Digital",

            bgm_night: "Ruhige Nacht", bgm_forest: "Wald", bgm_wave: "Wellen", bgm_rain: "Sanfter Regen", bgm_fire: "Lagerfeuer",
            bgm_piano: "Klavier", bgm_white: "Weißes Rauschen", bgm_brown: "Braunes Rauschen", bgm_pink: "Rosa Rauschen", bgm_wind: "Wind",
            bgm_underwater: "Unterwasser", bgm_lake: "See", bgm_meditation: "Meditation", bgm_clock: "Uhr", bgm_owl: "Eule",
            bgm_thunder: "Donner", bgm_chime: "Windspiel", bgm_keyboard: "Tastatur", bgm_violin: "Violine"
        },
        pt: { 
            app_title: "Sono AI", tab_player: "Player", tab_alarm: "Alarme", tab_log: "Diário", play_btn: "Tocar", stop_btn: "Parar", select_bgm_msg: "Escolher som", 
            mood_label: "Humor?", mood_calm: "Relaxado", mood_anxious: "Ansioso", mood_tired: "Cansado", goal_label: "Objetivo?", goal_deep: "Sono Profundo", goal_nap: "Sesta", goal_meditation: "Meditação", 
            btn_ai_recommend: "Sugestão AI", timer_label: "Temporizador", timer_off: "OFF", timer_15: "15 min", timer_30: "30 min", timer_60: "60 min", 
            btn_select_bgm: "Biblioteca", alarm_list_title: "Alarmes", sleep_record_title: "Registro", btn_sleep: "Dormir", msg_sleep_guide: "Toque para iniciar.", 
            btn_wake: "Acordar", analysis_title: "Análise", graph_trend: "Tendência", graph_weekly: "Média Semanal", ranking_title: "Top Sons", log_title: "Diário", 
            btn_reset_log: "Limpar Tudo", library_title: "Biblioteca", btn_add_music: "+ Adicionar", btn_edit: "Editar", btn_done: "Pronto", btn_back_player: "Voltar", 
            msg_del_confirm: "Excluir?", alert_plz_select: "Selecione um som da biblioteca.",
            
            // Alarm Sounds (PT)
            sound_ai: "Cósmico", sound_nature: "Sol", sound_marimba: "Tropical", sound_piano: "Elegância",
            sound_orchestra: "Glória", sound_8bit: "8-bit", sound_cyber: "Emergência",
            sound_def: "Padrão", sound_2: "Manhã", sound_3: "Digital",

            bgm_night: "Noite Calma", bgm_forest: "Floresta", bgm_wave: "Ondas", bgm_rain: "Chuva Suave", bgm_fire: "Fogueira",
            bgm_piano: "Piano", bgm_white: "Ruído Branco", bgm_brown: "Ruído Marrom", bgm_pink: "Ruído Rosa", bgm_wind: "Viento",
            bgm_underwater: "Subaquático", bgm_lake: "Lago", bgm_meditation: "Meditação", bgm_clock: "Relógio", bgm_owl: "Coruja",
            bgm_thunder: "Trovão", bgm_chime: "Sinos", bgm_keyboard: "Teclado", bgm_violin: "Violino"
        }
    };

    // --- 1. Web Audio API ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();
    const activeSources = {};
    const audioBufferCache = {};
    const loadingTracks = new Set();

    // --- 2. HTML要素取得 ---
    const playPauseButton = document.getElementById('play-pause-button');
    const volumeSlider = document.getElementById('volume-slider');
    const trackTitle = document.getElementById('track-title');
    const sleepTimerSelect = document.getElementById('sleep-timer-select');
    let sleepTimerId = null;

    const moodSelect = document.getElementById('mood-select');
    const goalSelect = document.getElementById('goal-select');
    const recommendButton = document.getElementById('recommend-button');
    const aiReasonDisplay = document.getElementById('ai-recommendation-reason');

    const pagePlayer = document.getElementById('page-player');
    const pageAnalysis = document.getElementById('page-analysis');
    const pageLibrary = document.getElementById('page-library');
    const pageLog = document.getElementById('page-log');
    const bgmListContainer = pageLibrary.querySelector('.bgm-list');
    
    const navTabPlayer = document.getElementById('nav-tab-player');
    const navTabAnalysis = document.getElementById('nav-tab-analysis');
    const navTabLog = document.getElementById('nav-tab-log');
    const navToLibrary = document.getElementById('nav-to-library');
    const navToPlayerFromLibrary = document.getElementById('nav-to-player-from-library');

    const addCustomBgmButton = document.getElementById('add-custom-bgm-button');
    const customBgmInput = document.getElementById('custom-bgm-input');
    const editBgmListButton = document.getElementById('edit-bgm-list-button');
    let bgmEditMode = false;
    const player = document.getElementById('bgm-player'); 
    const langSelect = document.getElementById('language-select');

    // --- 3. SPA ---
    function showPage(pageId) {
        if(pagePlayer) pagePlayer.classList.remove('active');
        if(pageAnalysis) pageAnalysis.classList.remove('active');
        if(pageLibrary) pageLibrary.classList.remove('active');
        if(pageLog) pageLog.classList.remove('active');
        
        if(navTabPlayer) navTabPlayer.classList.remove('active');
        if(navTabAnalysis) navTabAnalysis.classList.remove('active');
        if(navTabLog) navTabLog.classList.remove('active');

        if (pageId === 'page-player') {
            if(pagePlayer) pagePlayer.classList.add('active');
            if(navTabPlayer) navTabPlayer.classList.add('active');
        } else if (pageId === 'page-analysis') {
            if(pageAnalysis) pageAnalysis.classList.add('active');
            if(navTabAnalysis) navTabAnalysis.classList.add('active');
        } else if (pageId === 'page-log') {
            if(pageLog) pageLog.classList.add('active');
            if(navTabLog) navTabLog.classList.add('active');
        } else if (pageId === 'page-library') {
            if(pageLibrary) pageLibrary.classList.add('active');
            if(navTabPlayer) navTabPlayer.classList.add('active');
        }
    }

    if(navTabPlayer) navTabPlayer.addEventListener('click', () => showPage('page-player'));
    if(navTabAnalysis) navTabAnalysis.addEventListener('click', () => showPage('page-analysis'));
    if(navTabLog) navTabLog.addEventListener('click', () => showPage('page-log'));
    if(navToLibrary) navToLibrary.addEventListener('click', () => showPage('page-library'));
    if(navToPlayerFromLibrary) navToPlayerFromLibrary.addEventListener('click', () => showPage('page-player'));

    // --- 4. BGMデータ ---
    const BGM_DATA = [
        { src: 'sounds/sample1.mp3', title: '静かな夜', tags: ['calm', 'deep-sleep', 'tired'], volume: 0.3, image: 'images/night.jpg' },
        { src: 'sounds/sample2.mp3', title: '森のささやき', tags: ['anxious', 'meditation', 'calm'], volume: 1.0, image: 'images/forest.jpg' },
        { src: 'sounds/sample3.mp3', title: '穏やかな波', tags: ['tired', 'quick-nap', 'deep-sleep'], volume: 0.6, image: 'images/ocean.jpg' },
        { src: 'sounds/gentle_rain.mp3', title: '優しい雨音', tags: ['calm', 'anxious', 'deep-sleep'], volume: 0.4, image: 'images/rain.jpg' },
        { src: 'sounds/campfire.mp3', title: '暖かな焚き火', tags: ['calm', 'meditation', 'tired'], volume: 0.8, image: 'images/fire.jpg' },
        { src: 'sounds/soft_piano.mp3', title: '夜想ピアノ', tags: ['anxious', 'meditation', 'tired'], volume: 0.6, image: 'images/piano.jpg' },
        { src: 'sounds/white_noise.mp3', title: 'ホワイトノイズ', tags: ['deep-sleep', 'quick-nap'], volume: 0.5, image: 'images/white.jpg' },
        { src: 'sounds/brown_noise.mp3', title: 'ブラウンノイズ', tags: ['deep-sleep', 'anxious'], volume: 0.5, image: 'images/brown.jpg' },
        { src: 'sounds/pink_noise.mp3', title: 'ピンクノイズ', tags: ['deep-sleep', 'calm'], volume: 0.5, image: 'images/pink.jpg' },
        { src: 'sounds/wind.mp3', title: '風の通り道', tags: ['calm', 'meditation'], volume: 0.7, image: 'images/wind.jpg' },
        { src: 'sounds/underwater.mp3', title: '深海の抱擁', tags: ['deep-sleep', 'anxious'], volume: 0.6, image: 'images/underwater.jpg' },
        { src: 'sounds/lake.mp3', title: '湖畔のさざなみ', tags: ['calm', 'tired'], volume: 0.5, image: 'images/lake.jpg' },
        { src: 'sounds/meditation.mp3', title: '静寂の瞑想', tags: ['meditation', 'anxious'], volume: 0.6, image: 'images/meditation.jpg' },
        { src: 'sounds/clock.mp3', title: '古時計の鼓動', tags: ['quick-nap', 'meditation'], volume: 0.4, image: 'images/clock.jpg' },
        { src: 'sounds/owl.mp3', title: '月夜のフクロウ', tags: ['tired', 'calm'], volume: 0.5, image: 'images/owl.jpg' },
        { src: 'sounds/thunder.mp3', title: '遠雷の響き', tags: ['deep-sleep', 'anxious'], volume: 0.4, image: 'images/thunder.jpg' },
        { src: 'sounds/wind_chime.mp3', title: '縁側の風鈴', tags: ['calm', 'quick-nap'], volume: 0.7, image: 'images/chime.jpg' },
        { src: 'sounds/keyboard.mp3', title: '真夜中の執筆', tags: ['meditation', 'quick-nap'], volume: 0.5, image: 'images/keyboard.jpg' },
        { src: 'sounds/violin.mp3', title: '星空のバイオリン', tags: ['tired', 'meditation'], volume: 0.6, image: 'images/violin.jpg' }
    ];

    function generateBgmLibrary() {
        if(!bgmListContainer) return;
        bgmListContainer.innerHTML = ''; 
        BGM_DATA.forEach(track => createBgmCard(track.title, track.src, false));
    }

    function createBgmCard(title, src, isCustom, dbId = null) {
        const card = document.createElement('div');
        card.className = 'bgm-card';
        const button = document.createElement('button');
        button.className = 'bgm-item';
        button.dataset.title = title;
        if (src) button.dataset.src = src;
        if (isCustom && dbId) button.dataset.dbId = dbId;

        const trackData = BGM_DATA.find(t => t.title === title);
        if (trackData && trackData.image && !isCustom) {
            button.style.backgroundImage = `url('${trackData.image}')`;
        } else {
            button.style.background = 'linear-gradient(135deg, #3a3a3a, #555)';
        }

        const textSpan = document.createElement('span');
        textSpan.className = 'bgm-title-text';
        textSpan.textContent = title;
        button.appendChild(textSpan);

        const deleteBtn = document.createElement('span');
        deleteBtn.className = 'bgm-delete-btn';
        deleteBtn.innerHTML = '&times;';
        if (dbId) deleteBtn.setAttribute('data-delete-id', dbId);
        button.appendChild(deleteBtn);

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'bgm-vol-slider';
        slider.min = 0;
        slider.max = 1;
        slider.step = 0.01;
        slider.value = 0.5;
        slider.addEventListener('input', (e) => updateTrackVolume(title, parseFloat(e.target.value)));
        slider.addEventListener('click', (e) => e.stopPropagation());
        slider.addEventListener('touchstart', (e) => e.stopPropagation());

        card.appendChild(button);
        card.appendChild(slider);
        bgmListContainer.appendChild(card);
    }

    // --- 5. 再生ロジック ---
    async function loadAudioBuffer(src) {
        if (audioBufferCache[src]) return audioBufferCache[src];
        try {
            const response = await fetch(src);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
            audioBufferCache[src] = audioBuffer;
            return audioBuffer;
        } catch (error) { return null; }
    }

    async function toggleTrack(title, src, buttonElement) {
        if (loadingTracks.has(title)) return;
        if (audioCtx.state === 'suspended') await audioCtx.resume();

        if (activeSources[title]) {
            stopTrack(title);
            if (buttonElement) {
                buttonElement.classList.remove('playing');
                buttonElement.classList.remove('loading');
            }
            updateMainPlayerUI();
            return;
        }

        loadingTracks.add(title);
        if (buttonElement) buttonElement.classList.add('loading');

        try {
            let buffer;
            if (src.startsWith('blob:')) {
                 try {
                    const response = await fetch(src);
                    const arrayBuffer = await response.arrayBuffer();
                    buffer = await audioCtx.decodeAudioData(arrayBuffer);
                 } catch (e) { }
            } else {
                 buffer = await loadAudioBuffer(src);
            }

            if (!buffer) throw new Error("Buffer load failed");

            const source = audioCtx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            const gainNode = audioCtx.createGain();
            const trackData = BGM_DATA.find(t => t.title === title);
            const baseVolume = trackData ? (trackData.volume !== undefined ? trackData.volume : 1.0) : 1.0;
            
            let sliderVol = 0.5;
            if (buttonElement) {
                const slider = buttonElement.parentElement.querySelector('.bgm-vol-slider');
                if (slider) sliderVol = parseFloat(slider.value);
            }
            const masterVol = parseFloat(volumeSlider.value);
            gainNode.gain.value = baseVolume * sliderVol * masterVol;

            source.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            source.start(0);

            activeSources[title] = { source: source, gain: gainNode, baseVolume: baseVolume, sliderVolume: sliderVol };

            if (buttonElement) buttonElement.classList.add('playing');
            updateMainPlayerUI();
            if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; sleepTimerSelect.value = "0"; }

        } catch (error) {
            console.error(error);
        } finally {
            loadingTracks.delete(title);
            if (buttonElement) buttonElement.classList.remove('loading');
        }
    }

    function stopTrack(title) {
        const track = activeSources[title];
        if (track) {
            try { track.source.stop(); } catch(e) {} 
            track.source.disconnect();
            track.gain.disconnect();
            delete activeSources[title];
        }
    }

    function stopAllTracks() {
        Object.keys(activeSources).forEach(title => {
            stopTrack(title);
            const btn = document.querySelector(`.bgm-item[data-title="${title}"]`);
            if (btn) btn.classList.remove('playing');
        });
        updateMainPlayerUI();
    }

    function updateTrackVolume(title, sliderVol) {
        const track = activeSources[title];
        if (track) {
            track.sliderVolume = sliderVol;
            track.gain.gain.value = track.baseVolume * sliderVol * parseFloat(volumeSlider.value);
        }
    }

    if(volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
            const masterVol = parseFloat(e.target.value);
            Object.keys(activeSources).forEach(title => {
                const track = activeSources[title];
                if (track) track.gain.gain.value = track.baseVolume * track.sliderVolume * masterVol;
            });
        });
    }

    function updateMainPlayerUI(lang) {
        const playingTitles = Object.keys(activeSources);
        const currentLang = lang || safeStorage.getItem('appLanguage') || 'ja';
        
        if (playingTitles.length === 0) {
            if (TRANSLATIONS[currentLang]) {
                if(trackTitle) trackTitle.textContent = TRANSLATIONS[currentLang].select_bgm_msg;
                if(playPauseButton) playPauseButton.textContent = TRANSLATIONS[currentLang].play_btn;
            }
            if(player) player.dataset.isPlaying = 'false';
        } else {
            const first = playingTitles[0];
            const others = playingTitles.length - 1;
            if(trackTitle) trackTitle.textContent = others > 0 ? `${first} + ${others}` : first;
            
            if (TRANSLATIONS[currentLang]) {
                if(playPauseButton) playPauseButton.textContent = TRANSLATIONS[currentLang].stop_btn;
            }
            if(player) player.dataset.isPlaying = 'true';
            safeStorage.setItem('currentBgmTitle', playingTitles.join(' & '));
        }
    }

    if(playPauseButton) {
        playPauseButton.addEventListener('click', () => {
            if (Object.keys(activeSources).length > 0) {
                stopAllTracks();
            } else { 
                const currentLang = safeStorage.getItem('appLanguage') || 'ja';
                const msg = TRANSLATIONS[currentLang].alert_plz_select || "Select BGM";
                alert(msg); 
                showPage('page-library'); 
            }
        });
    }

    if(bgmListContainer) {
        bgmListContainer.addEventListener('click', (event) => {
            if (event.target.classList.contains('bgm-vol-slider')) return;
            const clickedButton = event.target.closest('.bgm-item');
            const clickedDelete = event.target.closest('.bgm-delete-btn');

            if (bgmEditMode && clickedDelete) {
                event.stopPropagation();
                const dbId = parseInt(clickedDelete.dataset.deleteId, 10);
                
                const currentLang = safeStorage.getItem('appLanguage') || 'ja';
                const msg = TRANSLATIONS[currentLang].msg_del_confirm || "Delete?";
                
                if (confirm(msg)) {
                    deleteBgmFromDB(dbId, () => clickedDelete.closest('.bgm-card').remove());
                }
                return;
            }
            if (bgmEditMode || !clickedButton) return;

            const title = clickedButton.dataset.title;
            if (clickedButton.dataset.dbId) {
                getBgmFromDB(parseInt(clickedButton.dataset.dbId, 10), (file) => {
                    if (file) toggleTrack(title, URL.createObjectURL(file), clickedButton);
                });
            } else {
                toggleTrack(title, clickedButton.dataset.src, clickedButton);
            }
        });
    }
    
    function playSingleTrack(title, src) {
        stopAllTracks();
        setTimeout(() => {
             const btn = document.querySelector(`.bgm-item[data-title="${title}"]`);
             if(btn) toggleTrack(title, src, btn);
        }, 50);
    }

    // --- 6. 多言語対応ロジック ---
    function updateLanguage(lang) {
        // 1. 保存を先に行う
        safeStorage.setItem('appLanguage', lang);
        if (langSelect) langSelect.value = lang;

        // 2. 静的テキストの書き換え
        document.querySelectorAll('[data-i18n]').forEach(elem => {
            const key = elem.dataset.i18n;
            if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
                elem.textContent = TRANSLATIONS[lang][key];
            }
        });
        
        // ページタイトルの翻訳
        if (TRANSLATIONS[lang] && TRANSLATIONS[lang].app_title) {
            document.title = TRANSLATIONS[lang].app_title;
        }
        
        // 3. 動的パーツの書き換え
        updateMainPlayerUI(lang);
        
        // 4. 編集ボタンの表記更新
        if(editBgmListButton) {
            editBgmListButton.textContent = bgmEditMode ? 
                (TRANSLATIONS[lang].btn_done || 'Done') : 
                (TRANSLATIONS[lang].btn_edit || 'Edit');
        }

        // 5. BGMリストのタイトル翻訳
        const bgmButtons = document.querySelectorAll('.bgm-item');
        bgmButtons.forEach(btn => {
            const originalTitle = btn.dataset.title;
            const trackEntry = BGM_DATA.find(t => t.title === originalTitle);
            if (trackEntry) {
                const keyMap = {
                    'night': 'bgm_night', 'forest': 'bgm_forest', 'ocean': 'bgm_wave', 'rain': 'bgm_rain', 'fire': 'bgm_fire',
                    'piano': 'bgm_piano', 'white': 'bgm_white', 'brown': 'bgm_brown', 'pink': 'bgm_pink', 'wind': 'bgm_wind',
                    'underwater': 'bgm_underwater', 'lake': 'bgm_lake', 'meditation': 'bgm_meditation', 'clock': 'bgm_clock',
                    'owl': 'bgm_owl', 'thunder': 'bgm_thunder', 'chime': 'bgm_chime', 'keyboard': 'bgm_keyboard', 'violin': 'bgm_violin'
                };
                let keyPart = null;
                if(trackEntry.image) {
                    const match = trackEntry.image.match(/images\/(.+)\.jpg/);
                    if(match) keyPart = match[1];
                }
                
                const transKey = keyMap[keyPart];
                if (transKey && TRANSLATIONS[lang][transKey]) {
                    const span = btn.querySelector('.bgm-title-text');
                    if (span) span.textContent = TRANSLATIONS[lang][transKey];
                }
            }
        });
    }

    if (langSelect) {
        langSelect.addEventListener('change', (e) => updateLanguage(e.target.value));
    }

    // --- 7. DB & Event Listeners ---
    function initDatabase() {
        try {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
            };
            request.onsuccess = (e) => { db = e.target.result; loadCustomBgmFromDB(); };
        } catch(e) { }
    }
    function loadCustomBgmFromDB() {
        if (!db) return;
        try {
            db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll().onsuccess = (e) => {
                e.target.result.forEach(t => addBgmButtonToList(t.title, t.id));
            };
        } catch(e) {}
    }
    function addBgmButtonToList(title, dbId) { createBgmCard(title, null, true, dbId); }
    function saveBgmToDB(file, callback) {
        if(!db) return;
        try {
            db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).add({ title: file.name, file: file }).onsuccess = (e) => callback(e.target.result);
        } catch(e) {}
    }
    function getBgmFromDB(id, callback) {
        if(!db) return;
        try {
            db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id).onsuccess = (e) => callback(e.target.result ? e.target.result.file : null);
        } catch(e) {}
    }
    function deleteBgmFromDB(id, callback) {
        if(!db) return;
        try {
            db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).delete(id).onsuccess = () => callback();
        } catch(e) {}
    }

    if(addCustomBgmButton) {
        addCustomBgmButton.addEventListener('click', () => customBgmInput.click());
        customBgmInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;
            saveBgmToDB(file, (newId) => {
                addBgmButtonToList(file.name, newId);
                playSingleTrack(file.name, URL.createObjectURL(file));
                showPage('page-player');
            });
            event.target.value = null;
        });
    }

    if(editBgmListButton) {
        editBgmListButton.addEventListener('click', () => {
            bgmEditMode = !bgmEditMode;
            bgmListContainer.classList.toggle('edit-mode', bgmEditMode);
            const currentLang = safeStorage.getItem('appLanguage') || 'ja';
            editBgmListButton.textContent = bgmEditMode ? 
                (TRANSLATIONS[currentLang].btn_done || 'Done') : 
                (TRANSLATIONS[currentLang].btn_edit || 'Edit');
            
            addCustomBgmButton.style.display = bgmEditMode ? 'none' : 'block';
            navToPlayerFromLibrary.style.display = bgmEditMode ? 'none' : 'block';
        });
    }

    // --- AIレコメンド ---
    function getRecommendation() {
        const mood = moodSelect ? moodSelect.value : 'calm';
        let recommendedTrack = BGM_DATA.find(t => t.tags.includes(mood)) || BGM_DATA[0];
        
        const currentLang = safeStorage.getItem('appLanguage') || 'ja';
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS['ja'];
        const moodLabel = dict[`mood_${mood}`] || mood;
        
        let reason = "";
        if (currentLang === 'ja') reason = `気分「${moodLabel}」に合わせて選曲しました。`;
        else if (currentLang === 'en') reason = `Selected for "${moodLabel}" mood.`;
        else if (currentLang === 'ko') reason = `기분 "${moodLabel}"에 맞춰 선곡했습니다.`;
        else if (currentLang === 'zh') reason = `根据心情“${moodLabel}”为您选曲。`;
        else if (currentLang === 'es') reason = `Seleccionado para el estado de ánimo "${moodLabel}".`;
        else if (currentLang === 'fr') reason = `Sélectionné pour l'humeur "${moodLabel}".`;
        else if (currentLang === 'de') reason = `Ausgewählt für Stimmung "${moodLabel}".`;
        else if (currentLang === 'pt') reason = `Selecionado para o humor "${moodLabel}".`;
        else reason = `Selected for ${moodLabel}.`;

        return { track: recommendedTrack, reason: reason };
    }
    
    if(recommendButton) {
        recommendButton.addEventListener('click', () => {
            const res = getRecommendation();
            aiReasonDisplay.textContent = res.reason;
            playSingleTrack(res.track.title, res.track.src);
        });
    }

    function handleSleepTimerChange() {
        if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
        const duration = parseInt(sleepTimerSelect.value, 10);
        if (duration > 0 && Object.keys(activeSources).length > 0) {
            sleepTimerId = setTimeout(() => { stopAllTracks(); sleepTimerSelect.value = "0"; }, duration * 1000);
        }
    }
    if(sleepTimerSelect) sleepTimerSelect.addEventListener('change', handleSleepTimerChange);

    // 初期化実行
    generateBgmLibrary(); 
    initDatabase();
    
    const savedLang = safeStorage.getItem('appLanguage') || 'ja';
    updateLanguage(savedLang);
});