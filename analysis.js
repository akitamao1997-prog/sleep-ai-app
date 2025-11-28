/* * analysis.js (v16 + アイデアA,B,C,E + グラフ)
 * アラーム、ミッション、睡眠ログ、カレンダー、グラフ機能のロジック
 */
document.addEventListener('DOMContentLoaded', () => {

    /* analysis.js の冒頭 (DOMContentLoaded の直後) に追加 */
    
    // analysis.js 専用の翻訳辞書 (アラーム名修正版)
    const UI_TEXT = {
        ja: { 
            bed: "ベッド", eff: "睡眠効率", wake: "中途覚醒", qual: "質", 
            chart_t: "睡眠時間 (h)", chart_q: "質 (★)", count_suffix: "回", unknown_bgm: "BGM不明",
            days: ['日', '月', '火', '水', '木', '金', '土'],
            status_tracking: "入眠検知中...<br>おやすみなさい。", status_sleep: "睡眠中です...<br>(センサー非対応)",
            status_detected: "入眠を検知しました。<br>中途覚醒を監視中...", status_wake: "中途覚醒を検知",
            time_h: "時間", time_m: "分", time_s: "秒",
            app_restart: "アプリ再起動", latency: "入眠潜時", actual: "実睡眠", btn_close: "閉じる",
            cal_fmt_ym: "{y}年 {m}月", cal_fmt_full: "{y}年 {m}月 {d}日",
            report_suffix: "のまとめ",
            lbl_avg_time: "平均睡眠時間", lbl_avg_eff: "平均効率", lbl_avg_qual: "平均の質",
            lbl_best_bgm: "ベストBGM", lbl_best_day: "ベスト曜日",
            days_full: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
            msg_no_alarm: "アラームは設定されていません。",
            snooze_label: "スヌーズ", mission_label: "ミッション", mis_none_short: "なし", repeat_none: "繰り返しなし",
            msg_wake_detect_fmt: "中途覚醒を検知 ({n}回目)<br>おやすみなさい...",
            msg_sleep_monitor: "入眠済み。<br>中途覚醒を監視中...",
            err_mash_timeout: "時間切れ！最初からやり直し！",
            err_no_sensor: "お使いのブラウザは加速度センサーに対応していません。",
            err_no_qr: "ミッション用のQRコードが登録されていません。ミッションを解除します。",
            msg_qr_success: "認証成功！", err_qr_mismatch: "登録されたQRコードと違います。再試行中...",
            msg_color_search: "色を探しています...", msg_color_found: "発見！ ({color})", msg_color_scanning: "スキャン中... (RGB: {r},{g},{b})",
            memo_title: "睡眠メモ", memo_qual_desc: "睡眠の質 (0=最低, 5=最高)", memo_desc: "今回の睡眠についてメモを残せます。", memo_ph: "（例）途中で目が覚めた、よく眠れた など", btn_skip: "スキップ", btn_save_finish: "保存して終了",
            desc_calc: "アラームを停止するには、計算に正解してください。", desc_shake: "アラームを停止するには、スマホを振ってください！", desc_shake_note: "(アラームは鳴り続けます)",
            desc_qr: "登録したQRコードをスキャンしてください。", desc_color: "指定された色を探してカメラにかざしてください！", desc_typing: "下の文字を一字一句間違えずに打ってください。",
            desc_mash: "制限時間内にボタンを連打しろ！", desc_memory: "光る順番を覚えてください...", btn_answer: "回答する", btn_submit: "決定", lbl_remaining: "残り", lbl_count_left: "あと",
            title_qr_register: "QRコードを登録", msg_confirm_qr: "このQRコードを登録しますか？\n\n[ {code}... ]", msg_qr_registered: "QRコードを登録しました。",
            msg_del_alarm: "このアラームを削除しますか？", msg_del_log: "このログを削除しますか？", msg_reset_logs: "本当にすべての睡眠ログを削除しますか？この操作は元に戻せません。", msg_logs_reset: "全ログをリセットしました。",
            btn_preview: "試聴", btn_stop: "停止",
            msg_time_is_up: "時間です！",
            rep_once: "一回限り", rep_daily: "毎日", rep_custom: "曜日指定", rep_none: "なし",
            snooze_fmt: "スヌーズ: {0}分 / {1}回",
            
            // アラーム音名 (JA)
            sound_def: "スタンダード", sound_2: "モーニング", sound_3: "デジタル",
            
            mis_none: "ミッションなし", mis_calc: "計算", mis_shake: "シェイク", mis_qr: "QRコード",
            mis_color: "カラーハント", mis_typing: "タイピング", mis_mash: "連打", mis_memory: "記憶力",
            diff_easy: "簡単", diff_norm: "普通", diff_hard: "難しい",
            bgm_night: "静かな夜", bgm_forest: "森のささやき", bgm_wave: "穏やかな波", bgm_rain: "優しい雨音", bgm_fire: "暖かな焚き火",
            bgm_piano: "夜想ピアノ", bgm_white: "ホワイトノイズ", bgm_brown: "ブラウンノイズ", bgm_pink: "ピンクノイズ", bgm_wind: "風の通り道",
            bgm_underwater: "深海の抱擁", bgm_lake: "湖畔のさざなみ", bgm_meditation: "静寂の瞑想", bgm_clock: "古時計の鼓動", bgm_owl: "月夜のフクロウ",
            bgm_thunder: "遠雷の響き", bgm_chime: "縁側の風鈴", bgm_keyboard: "真夜中の執筆", bgm_violin: "星空のバイオリン",
            title_add: "アラームを追加", title_edit: "アラームを編集",
            axis_time: "時間 (h)", axis_qual: "質 (★)",
            lbl_this_sleep: "今回の睡眠", msg_sleep_short: "睡眠時間が短すぎたため、ログは保存されませんでした。", msg_log_saved: "ログを保存しました。"
        },
        en: { 
            bed: "In Bed", eff: "Efficiency", wake: "Wake ups", qual: "Quality", 
            chart_t: "Sleep Time (h)", chart_q: "Quality (★)", count_suffix: " times", unknown_bgm: "Unknown BGM",
            days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            status_tracking: "Detecting sleep...<br>Good night.", status_sleep: "Sleeping...<br>(No sensor)",
            status_detected: "Sleep detected.<br>Monitoring wake ups...", status_wake: "Wake up detected",
            time_h: "h", time_m: "m", time_s: "s",
            app_restart: "App Restart", latency: "Latency", actual: "Actual Sleep", btn_close: "Close",
            cal_fmt_ym: "{m}/{y}", cal_fmt_full: "{m}/{d}/{y}",
            report_suffix: "Summary",
            lbl_avg_time: "Avg Sleep Time", lbl_avg_eff: "Avg Efficiency", lbl_avg_qual: "Avg Quality",
            lbl_best_bgm: "Best BGM", lbl_best_day: "Best Day",
            days_full: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            msg_no_alarm: "No alarms set.", snooze_label: "Snooze", mission_label: "Mission", mis_none_short: "None", repeat_none: "No Repeat",
            msg_wake_detect_fmt: "Wake up detected ({n} times)<br>Good night...",
            msg_sleep_monitor: "Asleep.<br>Monitoring wake ups...",
            err_mash_timeout: "Time's up! Start over!",
            err_no_sensor: "Browser not supported.", err_no_qr: "No QR code registered.", msg_qr_success: "Success!",
            err_qr_mismatch: "Mismatch. Retrying...", msg_color_search: "Searching...", msg_color_found: "Found! ({color})", msg_color_scanning: "Scanning...",
            memo_title: "Sleep Memo", memo_qual_desc: "Quality (0-5)", memo_desc: "Notes.", memo_ph: "e.g. Slept well", btn_skip: "Skip", btn_save_finish: "Save",
            desc_calc: "Solve the problem.", desc_shake: "Shake your phone!", desc_shake_note: "(Alarm continues)", desc_qr: "Scan registered QR.",
            desc_color: "Find the color!", desc_typing: "Type the text.", desc_mash: "Mash the button!", desc_memory: "Remember the order...",
            btn_answer: "Answer", btn_submit: "Submit", lbl_remaining: "Time", lbl_count_left: "Left",
            title_qr_register: "Register QR", msg_confirm_qr: "Register this QR?\n\n[ {code}... ]", msg_qr_registered: "Registered.",
            msg_del_alarm: "Delete this alarm?", msg_del_log: "Delete this log?", msg_reset_logs: "Reset all logs?", msg_logs_reset: "Logs reset.",
            btn_preview: "Preview", btn_stop: "Stop",
            msg_time_is_up: "It's time!",
            rep_once: "One-time", rep_daily: "Daily", rep_custom: "Custom", rep_none: "None",
            snooze_fmt: "Snooze: {0}m / {1}x",
            
            // Alarm Sounds (EN)
            sound_def: "Standard", sound_2: "Morning", sound_3: "Digital",
            
            mis_none: "No Mission", mis_calc: "Math", mis_shake: "Shake", mis_qr: "QR Code",
            mis_color: "Color Hunt", mis_typing: "Typing", mis_mash: "Mash", mis_memory: "Memory",
            diff_easy: "Easy", diff_norm: "Normal", diff_hard: "Hard",
            bgm_night: "Quiet Night", bgm_forest: "Forest Whisper", bgm_wave: "Calm Waves", bgm_rain: "Gentle Rain", bgm_fire: "Bonfire",
            bgm_piano: "Nocturne", bgm_white: "White Noise", bgm_brown: "Brown Noise", bgm_pink: "Pink Noise", bgm_wind: "Windy Path",
            bgm_underwater: "Deep Sea", bgm_lake: "Lakeside", bgm_meditation: "Meditation", bgm_clock: "Old Clock", bgm_owl: "Night Owl",
            bgm_thunder: "Distant Thunder", bgm_chime: "Wind Chime", bgm_keyboard: "Midnight Typing", bgm_violin: "Starry Violin",
            title_add: "Add Alarm", title_edit: "Edit Alarm",
            axis_time: "Time (h)", axis_qual: "Quality (★)",
            lbl_this_sleep: "Sleep Duration", msg_sleep_short: "Sleep too short. Log not saved.", msg_log_saved: "Log saved."
        },
        ko: { 
            bed: "침상", eff: "수면 효율", wake: "중도 각성", qual: "품질", 
            chart_t: "수면 시간 (h)", chart_q: "품질 (★)", count_suffix: "회", unknown_bgm: "BGM 불명",
            days: ['일', '월', '화', '수', '목', '금', '토'],
            status_tracking: "입면 감지 중...<br>안녕히 주무세요.", status_sleep: "수면 중입니다...<br>(센서 미지원)",
            status_detected: "입면 감지됨.<br>중도 각성 감시 중...", status_wake: "중도 각성 감지",
            time_h: "시간", time_m: "분", time_s: "초",
            app_restart: "앱 재시작", latency: "수면 잠복기", actual: "실제 수면", btn_close: "닫기",
            cal_fmt_ym: "{y}년 {m}월", cal_fmt_full: "{y}년 {m}월 {d}일",
            report_suffix: "요약",
            lbl_avg_time: "평균 수면 시간", lbl_avg_eff: "평균 효율", lbl_avg_qual: "평균 품질",
            lbl_best_bgm: "베스트 BGM", lbl_best_day: "베스트 요일",
            days_full: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
            msg_no_alarm: "알람이 설정되지 않았습니다.", snooze_label: "스누즈", mission_label: "미션", mis_none_short: "없음", repeat_none: "반복 없음",
            msg_wake_detect_fmt: "중도 각성 감지 ({n}회째)<br>안녕히 주무세요...",
            msg_sleep_monitor: "입면 완료.<br>중도 각성 감시 중...",
            err_mash_timeout: "시간 초과! 처음부터 다시 하세요!",
            err_no_sensor: "센서 미지원.", err_no_qr: "QR 미등록.", msg_qr_success: "성공!",
            err_qr_mismatch: "불일치. 재시도...", msg_color_search: "색상 찾는 중...", msg_color_found: "발견! ({color})", msg_color_scanning: "스캔 중...",
            memo_title: "수면 메모", memo_qual_desc: "품질 (0-5)", memo_desc: "메모를 남기세요.", memo_ph: "예: 잘 잤음", btn_skip: "건너뛰기", btn_save_finish: "저장",
            desc_calc: "문제를 푸세요.", desc_shake: "흔드세요!", desc_shake_note: "(알람 계속됨)", desc_qr: "QR 스캔.", desc_color: "색상 찾기!", desc_typing: "입력하세요.", desc_mash: "연타하세요!", desc_memory: "순서 기억...", btn_answer: "답변", btn_submit: "확인", lbl_remaining: "시간", lbl_count_left: "횟수",
            title_qr_register: "QR 코드 등록", msg_confirm_qr: "이 QR 코드를 등록하시겠습니까?\n\n[ {code}... ]", msg_qr_registered: "등록되었습니다.",
            msg_del_alarm: "삭제하시겠습니까?", msg_del_log: "삭제하시겠습니까?", msg_reset_logs: "초기화하시겠습니까?", msg_logs_reset: "초기화되었습니다.",
            btn_preview: "듣기", btn_stop: "정지",
            msg_time_is_up: "시간입니다!",
            rep_once: "한 번만", rep_daily: "매일", rep_custom: "요일 지정", rep_none: "없음",
            snooze_fmt: "스누즈: {0}분 / {1}회",
            
            // Alarm Sounds (KO)
            sound_def: "스탠다드", sound_2: "모닝", sound_3: "디지털",
            
            mis_none: "미션 없음", mis_calc: "계산", mis_shake: "흔들기", mis_qr: "QR 코드",
            mis_color: "색깔 찾기", mis_typing: "타이핑", mis_mash: "연타", mis_memory: "기억력",
            diff_easy: "쉬움", diff_norm: "보통", diff_hard: "어려움",
            bgm_night: "고요한 밤", bgm_forest: "숲의 속삭임", bgm_wave: "잔잔한 파도", bgm_rain: "부드러운 빗소리", bgm_fire: "따뜻한 모닥불",
            bgm_piano: "야상곡", bgm_white: "화이트 노이즈", bgm_brown: "브라운 노이즈", bgm_pink: "핑크 노이즈", bgm_wind: "바람의 길",
            bgm_underwater: "심해의 포옹", bgm_lake: "호숫가", bgm_meditation: "정적의 명상", bgm_clock: "오래된 시계", bgm_owl: "달밤의 부엉이",
            bgm_thunder: "멀리서 들리는 천둥", bgm_chime: "풍경 소리", bgm_keyboard: "한밤의 타이핑", bgm_violin: "별이 빛나는 밤",
            title_add: "알람 추가", title_edit: "알람 편집",
            axis_time: "시간 (h)", axis_qual: "품질 (★)",
            lbl_this_sleep: "이번 수면", msg_sleep_short: "수면 시간이 너무 짧아 저장되지 않았습니다.", msg_log_saved: "로그가 저장되었습니다."
        },
        zh: { 
            bed: "卧床", eff: "睡眠效率", wake: "中途觉醒", qual: "质量", 
            chart_t: "睡眠时长 (h)", chart_q: "质量 (★)", count_suffix: "次", unknown_bgm: "BGM不明",
            days: ['日', '一', '二', '三', '四', '五', '六'],
            status_tracking: "检测睡眠中...<br>晚安。", status_sleep: "睡眠中...<br>(无传感器)",
            status_detected: "检测到入睡。<br>监测中途觉醒中...", status_wake: "检测到觉醒",
            time_h: "小时", time_m: "分", time_s: "秒",
            app_restart: "应用重启", latency: "入睡潜伏期", actual: "实际睡眠", btn_close: "关闭",
            cal_fmt_ym: "{y}年 {m}月", cal_fmt_full: "{y}年 {m}月 {d}日",
            report_suffix: "的总结",
            lbl_avg_time: "平均睡眠时间", lbl_avg_eff: "平均效率", lbl_avg_qual: "平均质量",
            lbl_best_bgm: "最佳BGM", lbl_best_day: "最佳星期",
            days_full: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
            msg_no_alarm: "未设置闹钟。", snooze_label: "贪睡", mission_label: "任务", mis_none_short: "无", repeat_none: "不重复",
            msg_wake_detect_fmt: "检测到觉醒 (第{n}次)<br>晚安...",
            msg_sleep_monitor: "已入睡。<br>监测中途觉醒中...",
            err_mash_timeout: "超时！请重试！", err_no_sensor: "无传感器支持。", err_no_qr: "未注册二维码。", msg_qr_success: "成功！",
            err_qr_mismatch: "不匹配。重试中...", msg_color_search: "寻找颜色...", msg_color_found: "发现！ ({color})", msg_color_scanning: "扫描中...",
            memo_title: "睡眠备注", memo_qual_desc: "质量 (0-5)", memo_desc: "备注。", memo_ph: "例：睡得好", btn_skip: "跳过", btn_save_finish: "保存",
            desc_calc: "解决问题。", desc_shake: "摇晃手机！", desc_shake_note: "(持续响铃)", desc_qr: "扫描二维码。", desc_color: "寻找颜色！", desc_typing: "输入文字。", desc_mash: "连打！", desc_memory: "记住顺序...", btn_answer: "回答", btn_submit: "确定", lbl_remaining: "剩余", lbl_count_left: "剩余",
            title_qr_register: "注册二维码", msg_confirm_qr: "注册此二维码？\n\n[ {code}... ]", msg_qr_registered: "已注册。",
            msg_del_alarm: "删除？", msg_del_log: "删除？", msg_reset_logs: "重置所有？", msg_logs_reset: "已重置。",
            btn_preview: "试听", btn_stop: "停止",
            msg_time_is_up: "时间到了！",
            axis_time: "时间 (h)", axis_qual: "质量 (★)",
            rep_once: "一次", rep_daily: "每天", rep_custom: "自定义", rep_none: "无",
            snooze_fmt: "贪睡: {0}分 / {1}次",
            
            // Alarm Sounds (ZH)
            sound_def: "标准音", sound_2: "早安", sound_3: "电子音",
            
            mis_none: "无任务", mis_calc: "计算", mis_shake: "摇动", mis_qr: "二维码",
            mis_color: "寻色", mis_typing: "打字", mis_mash: "连打", mis_memory: "记忆",
            diff_easy: "简单", diff_norm: "普通", diff_hard: "困难",
            bgm_night: "静谧之夜", bgm_forest: "森林细语", bgm_wave: "平静波浪", bgm_rain: "温柔雨声", bgm_fire: "温暖篝火",
            bgm_piano: "夜曲", bgm_white: "白噪音", bgm_brown: "红噪音", bgm_pink: "粉红噪音", bgm_wind: "风通过道",
            bgm_underwater: "深海拥抱", bgm_lake: "湖畔涟漪", bgm_meditation: "静寂冥想", bgm_clock: "古钟心跳", bgm_owl: "月夜猫头鹰",
            bgm_thunder: "远雷回响", bgm_chime: "缘侧风铃", bgm_keyboard: "午夜写作", bgm_violin: "星空小提琴",
            title_add: "添加闹钟", title_edit: "编辑闹钟",
            lbl_this_sleep: "本次睡眠", msg_sleep_short: "睡眠时间太短，未保存记录。", msg_log_saved: "记录已保存。"
        },
        es: { 
            bed: "En cama", eff: "Eficiencia", wake: "Despertares", qual: "Calidad", 
            chart_t: "Tiempo (h)", chart_q: "Calidad (★)", count_suffix: " veces", unknown_bgm: "Desconocido",
            days: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
            status_tracking: "Detectando sueño...<br>Buenas noches.", status_sleep: "Durmiendo...<br>(Sin sensor)",
            status_detected: "Sueño detectado.<br>Monitoreando...", status_wake: "Despertar detectado",
            time_h: "h", time_m: "m", time_s: "s",
            app_restart: "Reinicio App", latency: "Latencia", actual: "Sueño Real", btn_close: "Cerrar",
            cal_fmt_ym: "{m}/{y}", cal_fmt_full: "{d}/{m}/{y}",
            report_suffix: "Resumen",
            lbl_avg_time: "Tiempo Promedio", lbl_avg_eff: "Eficiencia Prom.", lbl_avg_qual: "Calidad Prom.",
            lbl_best_bgm: "Mejor Sonido", lbl_best_day: "Mejor Día",
            days_full: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
            msg_no_alarm: "No hay alarmas configuradas.", snooze_label: "Posponer", mission_label: "Misión", mis_none_short: "Ninguna", repeat_none: "Sin Repetición",
            msg_wake_detect_fmt: "Despertar detectado ({n}ª vez)<br>Buenas noches...",
            msg_sleep_monitor: "Dormido.<br>Monitoreando...",
            err_mash_timeout: "¡Tiempo agotado!", err_no_sensor: "Sin acelerómetro.", err_no_qr: "Sin QR.", msg_qr_success: "¡Éxito!",
            err_qr_mismatch: "Incorrecto.", msg_color_search: "Buscando...", msg_color_found: "¡Encontrado!", msg_color_scanning: "Escaneando...",
            memo_title: "Nota", memo_qual_desc: "Calidad (0-5)", memo_desc: "Nota.", memo_ph: "ej. Dormí bien", btn_skip: "Omitir", btn_save_finish: "Guardar",
            desc_calc: "Resuelve.", desc_shake: "¡Agita!", desc_shake_note: "(Continúa)", desc_qr: "Escanea QR.", desc_color: "¡Busca color!", desc_typing: "Escribe.", desc_mash: "¡Presiona!", desc_memory: "Recuerda...", btn_answer: "Responder", btn_submit: "Enviar", lbl_remaining: "Tiempo", lbl_count_left: "Faltan",
            title_qr_register: "Registrar QR", msg_confirm_qr: "¿Registrar?", msg_qr_registered: "Registrado.",
            msg_del_alarm: "¿Borrar?", msg_del_log: "¿Borrar?", msg_reset_logs: "¿Restablecer?", msg_logs_reset: "Restablecido.",
            btn_preview: "Probar", btn_stop: "Parar",
            msg_time_is_up: "¡Es la hora!",
            axis_time: "Tiempo (h)", axis_qual: "Calidad (★)",
            rep_once: "Una vez", rep_daily: "Diario", rep_custom: "Personalizado", rep_none: "Ninguna",
            snooze_fmt: "Posponer: {0}m / {1}x",
            
            // Alarm Sounds (ES)
            sound_def: "Estándar", sound_2: "Mañana", sound_3: "Digital",
            
            mis_none: "Sin Misión", mis_calc: "Matemáticas", mis_shake: "Agitar", mis_qr: "Código QR",
            mis_color: "Color", mis_typing: "Escribir", mis_mash: "Machacar", mis_memory: "Memoria",
            diff_easy: "Fácil", diff_norm: "Normal", diff_hard: "Difícil",
            bgm_night: "Noche Tranquila", bgm_forest: "Susurro del Bosque", bgm_wave: "Olas en Calma", bgm_rain: "Lluvia Suave", bgm_fire: "Hoguera",
            bgm_piano: "Nocturno", bgm_white: "Ruido Blanco", bgm_brown: "Ruido Marrón", bgm_pink: "Ruido Rosa", bgm_wind: "Viento",
            bgm_underwater: "Bajo el Agua", bgm_lake: "Lago", bgm_meditation: "Meditación", bgm_clock: "Reloj Antiguo", bgm_owl: "Búho Nocturno",
            bgm_thunder: "Trueno Lejano", bgm_chime: "Campanas de Viento", bgm_keyboard: "Teclado Nocturno", bgm_violin: "Violín Estrellado",
            title_add: "Añadir Alarma", title_edit: "Editar Alarma",
            lbl_this_sleep: "Este sueño", msg_sleep_short: "Muy corto. No guardado.", msg_log_saved: "Registro guardado."
        },
        fr: { 
            bed: "Au lit", eff: "Efficacité", wake: "Réveils", qual: "Qualité", 
            chart_t: "Durée (h)", chart_q: "Qualité (★)", count_suffix: " fois", unknown_bgm: "Inconnu",
            days: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
            status_tracking: "Détection sommeil...<br>Bonne nuit.", status_sleep: "Sommeil...<br>(Sans capteur)",
            status_detected: "Sommeil détecté.<br>Surveillance...", status_wake: "Réveil détecté",
            time_h: "h", time_m: "m", time_s: "s",
            app_restart: "Redémarrage", latency: "Latence", actual: "Sommeil Réel", btn_close: "Fermer",
            cal_fmt_ym: "{m}/{y}", cal_fmt_full: "{d}/{m}/{y}",
            report_suffix: "Résumé",
            lbl_avg_time: "Temps Moyen", lbl_avg_eff: "Efficacité Moy.", lbl_avg_qual: "Qualité Moy.",
            lbl_best_bgm: "Meilleur Son", lbl_best_day: "Meilleur Jour",
            days_full: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
            msg_no_alarm: "Aucune alarme définie.", snooze_label: "Répétition", mission_label: "Mission", mis_none_short: "Aucune", repeat_none: "Pas de répétition",
            msg_wake_detect_fmt: "Réveil détecté ({n}e fois)<br>Bonne nuit...",
            msg_sleep_monitor: "Endormi.<br>Surveillance...",
            err_mash_timeout: "Temps écoulé !", err_no_sensor: "Pas de capteur.", err_no_qr: "Pas de QR.", msg_qr_success: "Succès !",
            err_qr_mismatch: "Incorrect.", msg_color_search: "Recherche...", msg_color_found: "Trouvé !", msg_color_scanning: "Scan...",
            memo_title: "Note", memo_qual_desc: "Qualité (0-5)", memo_desc: "Note.", memo_ph: "ex. Bien dormi", btn_skip: "Passer", btn_save_finish: "Enregistrer",
            desc_calc: "Résolvez.", desc_shake: "Secouez !", desc_shake_note: "(Continue)", desc_qr: "Scannez QR.", desc_color: "Trouvez couleur !", desc_typing: "Tapez.", desc_mash: "Tapotez !", desc_memory: "Mémorisez...", btn_answer: "Répondre", btn_submit: "Valider", lbl_remaining: "Temps", lbl_count_left: "Reste",
            title_qr_register: "Enregistrer QR", msg_confirm_qr: "Enregistrer ?", msg_qr_registered: "Enregistré.",
            msg_del_alarm: "Supprimer ?", msg_del_log: "Supprimer ?", msg_reset_logs: "Réinitialiser ?", msg_logs_reset: "Réinitialisé.",
            btn_preview: "Aperçu", btn_stop: "Arrêter",
            msg_time_is_up: "C'est l'heure !",
            axis_time: "Durée (h)", axis_qual: "Qualité (★)",
            rep_once: "Une fois", rep_daily: "Tous les jours", rep_custom: "Personnalisé", rep_none: "Aucune",
            snooze_fmt: "Répétition: {0}m / {1}x",
            
            // Alarm Sounds (FR)
            sound_def: "Standard", sound_2: "Matin", sound_3: "Numérique",
            
            mis_none: "Aucune", mis_calc: "Calcul", mis_shake: "Secouer", mis_qr: "Code QR",
            mis_color: "Couleur", mis_typing: "Frapper", mis_mash: "Tapoter", mis_memory: "Mémoire",
            diff_easy: "Facile", diff_norm: "Normal", diff_hard: "Difficile",
            bgm_night: "Nuit Calme", bgm_forest: "Forêt", bgm_wave: "Vagues", bgm_rain: "Pluie Douce", bgm_fire: "Feu de Camp",
            bgm_piano: "Piano", bgm_white: "Bruit Blanc", bgm_brown: "Bruit Brun", bgm_pink: "Bruit Rose", bgm_wind: "Vent",
            bgm_underwater: "Sous l'eau", bgm_lake: "Lac", bgm_meditation: "Méditation", bgm_clock: "Horloge", bgm_owl: "Chouette",
            bgm_thunder: "Tonnerre", bgm_chime: "Carillon", bgm_keyboard: "Clavier", bgm_violin: "Violon",
            title_add: "Ajouter Réveil", title_edit: "Modifier Réveil",
            lbl_this_sleep: "Ce sommeil", msg_sleep_short: "Trop court. Non enregistré.", msg_log_saved: "Journal enregistré."
        },
        de: { 
            bed: "Im Bett", eff: "Effizienz", wake: "Aufwach", qual: "Qualität", 
            chart_t: "Dauer (h)", chart_q: "Qualität (★)", count_suffix: " Mal", unknown_bgm: "Unbekannt",
            days: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
            status_tracking: "Erkenne Schlaf...<br>Gute Nacht.", status_sleep: "Schlafen...<br>(Kein Sensor)",
            status_detected: "Schlaf erkannt.<br>Überwachung...", status_wake: "Aufwachen erkannt",
            time_h: "h", time_m: "m", time_s: "s",
            app_restart: "Neustart", latency: "Latenz", actual: "Echter Schlaf", btn_close: "Schließen",
            cal_fmt_ym: "{m}/{y}", cal_fmt_full: "{d}.{m}.{y}",
            report_suffix: "Zusammenfassung",
            lbl_avg_time: "Ø Schlafzeit", lbl_avg_eff: "Ø Effizienz", lbl_avg_qual: "Ø Qualität",
            lbl_best_bgm: "Bester Sound", lbl_best_day: "Bester Tag",
            days_full: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
            msg_no_alarm: "Kein Wecker gestellt.", snooze_label: "Snooze", mission_label: "Mission", mis_none_short: "Keine", repeat_none: "Keine Wiederholung",
            msg_wake_detect_fmt: "Aufwachen erkannt ({n}. Mal)<br>Gute Nacht...",
            msg_sleep_monitor: "Eingeschlafen.<br>Überwachung...",
            err_mash_timeout: "Zeit abgelaufen!", err_no_sensor: "Kein Sensor.", err_no_qr: "Kein QR.", msg_qr_success: "Erfolg!",
            err_qr_mismatch: "Falsch.", msg_color_search: "Suche...", msg_color_found: "Gefunden!", msg_color_scanning: "Scanne...",
            memo_title: "Notiz", memo_qual_desc: "Qualität (0-5)", memo_desc: "Notiz.", memo_ph: "z.B. Gut geschlafen", btn_skip: "Überspringen", btn_save_finish: "Speichern",
            desc_calc: "Lösen.", desc_shake: "Schütteln!", desc_shake_note: "(Weiter)", desc_qr: "QR Scannen.", desc_color: "Farbe finden!", desc_typing: "Tippen.", desc_mash: "Drücken!", desc_memory: "Merken...", btn_answer: "Antworten", btn_submit: "OK", lbl_remaining: "Zeit", lbl_count_left: "Übrig",
            title_qr_register: "Registrieren", msg_confirm_qr: "Registrieren?", msg_qr_registered: "Registriert.",
            msg_del_alarm: "Löschen?", msg_del_log: "Löschen?", msg_reset_logs: "Reset?", msg_logs_reset: "Reset erledigt.",
            btn_preview: "Test", btn_stop: "Stopp",
            msg_time_is_up: "Zeit ist um!",
            axis_time: "Zeit (h)", axis_qual: "Qualität (★)",
            rep_once: "Einmalig", rep_daily: "Täglich", rep_custom: "Benutzerdef.", rep_none: "Keine",
            snooze_fmt: "Snooze: {0}m / {1}x",
            
            // Alarm Sounds (DE)
            sound_def: "Standard", sound_2: "Morgen", sound_3: "Digital",
            
            mis_none: "Keine", mis_calc: "Mathe", mis_shake: "Schütteln", mis_qr: "QR Code",
            mis_color: "Farbe", mis_typing: "Tippen", mis_mash: "Drücken", mis_memory: "Gedächtnis",
            diff_easy: "Leicht", diff_norm: "Normal", diff_hard: "Schwer",
            bgm_night: "Ruhige Nacht", bgm_forest: "Wald", bgm_wave: "Wellen", bgm_rain: "Sanfter Regen", bgm_fire: "Lagerfeuer",
            bgm_piano: "Klavier", bgm_white: "Weißes Rauschen", bgm_brown: "Braunes Rauschen", bgm_pink: "Rosa Rauschen", bgm_wind: "Wind",
            bgm_underwater: "Unterwasser", bgm_lake: "See", bgm_meditation: "Meditation", bgm_clock: "Uhr", bgm_owl: "Eule",
            bgm_thunder: "Donner", bgm_chime: "Windspiel", bgm_keyboard: "Tastatur", bgm_violin: "Violine",
            title_add: "Wecker hinz.", title_edit: "Wecker bearb.",
            lbl_this_sleep: "Dieser Schlaf", msg_sleep_short: "Zu kurz. Nicht gespeichert.", msg_log_saved: "Protokoll gespeichert."
        },
        pt: { 
            bed: "Na cama", eff: "Eficiência", wake: "Despertares", qual: "Qualidade", 
            chart_t: "Tempo (h)", chart_q: "Qualidade (★)", count_suffix: " vezes", unknown_bgm: "Desconhecido",
            days: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
            status_tracking: "Detectando sono...<br>Boa noite.", status_sleep: "Dormindo...<br>(Sem sensor)",
            status_detected: "Sono detectado.<br>Monitorando...", status_wake: "Despertar detectado",
            time_h: "h", time_m: "m", time_s: "s",
            app_restart: "Reinício", latency: "Latência", actual: "Sono Real", btn_close: "Fechar",
            cal_fmt_ym: "{m}/{y}", cal_fmt_full: "{d}/{m}/{y}",
            report_suffix: "Resumo",
            lbl_avg_time: "Tempo Médio", lbl_avg_eff: "Eficiência Média", lbl_avg_qual: "Qualidade Média",
            lbl_best_bgm: "Melhor Som", lbl_best_day: "Melhor Dia",
            days_full: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
            msg_no_alarm: "Nenhum alarme definido.", snooze_label: "Soneca", mission_label: "Missão", mis_none_short: "Nenhuma", repeat_none: "Sem Repetição",
            msg_wake_detect_fmt: "Despertar detectado ({n}ª vez)<br>Boa noite...",
            msg_sleep_monitor: "Dormiu.<br>Monitorando...",
            err_mash_timeout: "Acabou o tempo!", err_no_sensor: "Sem sensor.", err_no_qr: "Sem QR.", msg_qr_success: "Sucesso!",
            err_qr_mismatch: "Incorreto.", msg_color_search: "Procurando...", msg_color_found: "Encontrado!", msg_color_scanning: "Escaneando...",
            memo_title: "Nota", memo_qual_desc: "Qualidade (0-5)", memo_desc: "Nota.", memo_ph: "ex. Acordei", btn_skip: "Pular", btn_save_finish: "Salvar",
            desc_calc: "Resolva.", desc_shake: "Agite!", desc_shake_note: "(Continua)", desc_qr: "Escaneie QR.", desc_color: "Encontre cor!", desc_typing: "Digite.", desc_mash: "Esmague!", desc_memory: "Lembre...", btn_answer: "Responder", btn_submit: "Enviar", lbl_remaining: "Tempo", lbl_count_left: "Restam",
            title_qr_register: "Registrar", msg_confirm_qr: "Registrar?", msg_qr_registered: "Registrado.",
            msg_del_alarm: "Excluir?", msg_del_log: "Excluir?", msg_reset_logs: "Redefinir?", msg_logs_reset: "Redefinido.",
            btn_preview: "Ouvir", btn_stop: "Parar",
            msg_time_is_up: "É a hora!",
            axis_time: "Tempo (h)", axis_qual: "Qualidade (★)",
            rep_once: "Uma vez", rep_daily: "Diariamente", rep_custom: "Personalizado", rep_none: "Nenhuma",
            snooze_fmt: "Soneca: {0}m / {1}x",
            
            // Alarm Sounds (PT)
            sound_def: "Padrão", sound_2: "Manhã", sound_3: "Digital",
            
            mis_none: "Sem Missão", mis_calc: "Matemática", mis_shake: "Agitar", mis_qr: "QR Code",
            mis_color: "Cor", mis_typing: "Digitar", mis_mash: "Esmagar", mis_memory: "Memória",
            diff_easy: "Fácil", diff_norm: "Normal", diff_hard: "Difícil",
            bgm_night: "Noite Calma", bgm_forest: "Floresta", bgm_wave: "Ondas", bgm_rain: "Chuva Suave", bgm_fire: "Fogueira",
            bgm_piano: "Piano", bgm_white: "Ruído Branco", bgm_brown: "Ruído Marrom", bgm_pink: "Ruído Rosa", bgm_wind: "Viento",
            bgm_underwater: "Subaquático", bgm_lake: "Lago", bgm_meditation: "Meditação", bgm_clock: "Relógio", bgm_owl: "Coruja",
            bgm_thunder: "Trovão", bgm_chime: "Sinos", bgm_keyboard: "Teclado", bgm_violin: "Violino",
            title_add: "Adicionar", title_edit: "Editar",
            lbl_this_sleep: "Este sono", msg_sleep_short: "Muito curto. Não salvo.", msg_log_saved: "Registro salvo."
        }
    };

    // 現在の言語を取得する関数
    function t(key) {
        const lang = localStorage.getItem('appLanguage') || 'ja';
        // 該当キーがない場合はjaをフォールバック、それでもなければ空文字
        return (UI_TEXT[lang] && UI_TEXT[lang][key]) ? UI_TEXT[lang][key] : (UI_TEXT['ja'][key] || '');
    }
    
    // BGM名を翻訳するヘルパー関数 (★これが抜けていました)
    function tBgm(originalTitle) {
        const titleToKey = {
            "静かな夜": "bgm_night", "森のささやき": "bgm_forest", "穏やかな波": "bgm_wave", "優しい雨音": "bgm_rain", "暖かな焚き火": "bgm_fire",
            "夜想ピアノ": "bgm_piano", "ホワイトノイズ": "bgm_white", "ブラウンノイズ": "bgm_brown", "ピンクノイズ": "bgm_pink", "風の通り道": "bgm_wind",
            "深海の抱擁": "bgm_underwater", "湖畔のさざなみ": "bgm_lake", "静寂の瞑想": "bgm_meditation", "古時計の鼓動": "bgm_clock", "月夜のフクロウ": "bgm_owl",
            "遠雷の響き": "bgm_thunder", "縁側の風鈴": "bgm_chime", "真夜中の執筆": "bgm_keyboard", "星空のバイオリン": "bgm_violin"
        };
        const key = titleToKey[originalTitle];
        if (key) return t(key) || originalTitle;
        return originalTitle;
    }

    // 言語切り替えを監視して再描画
    const ls = document.getElementById('language-select');
    if(ls) ls.addEventListener('change', () => { 
        setTimeout(() => { renderLogHistory(); renderSleepCharts(); }, 100); 
    });

    // --- 1. グローバル変数と定数 ---

    // ... (既存のコード)
    // アラーム音プレビュー用 (v12)
    const previewAudio = new Audio();

    // ▼▼▼ バイブレーション用変数を追加 ▼▼▼
    let vibrationInterval = null; 
    // ▲▲▲ 追加ここまで ▲▲▲

    // --- 2. HTML要素の取得 ---
// ... (以下省略)
    
    // ストレージキー
    const ALARMS_KEY = 'sleepAIAlarms'; // アラームリスト
    const LOG_HISTORY_KEY = 'sleepLogHistory'; // 睡眠ログ履歴
    const QR_CODE_KEY = 'sleepAIQRCode'; // 登録されたQRコード
    
    // アラーム関連
    let alarms = []; // アラームの配列
    let alarmCheckInterval = null; // アラームチェック用のタイマー
    let activeAlarmId = null; // 現在鳴動中のアラームID
    let activeMission = null; // 現在実行中のミッション
    let snoozeTimeoutId = null; // スヌーズ用のタイマーID
    let snoozeCountRemaining = 0; // 残りスヌーズ回数
    
    // 睡眠ログ関連
    let sleepStartTime = null; // 睡眠開始時刻
    let sleepTimerInterval = null; // 睡眠時間計測タイマー
    let currentLogData = {}; // (v15) 現在のログデータ（メモ用）

    let wakeLock = null;
    
    // (アイデアA/D) 自動入眠・中途覚醒検知用
    let motionHistory = []; // 動作履歴
    let motionCheckInterval = null; // 動作チェックタイマー
    const MOTION_THRESHOLD_SLEEP = 0.1; // 入眠判定用の閾値 (静か)
    const MOTION_THRESHOLD_WAKE = 0.5;  // 中途覚醒判定用の閾値 (動きあり)
    const STABLE_DURATION_MS = 15 * 60 * 1000; // 入眠判定に必要な静寂時間 (15分)
    const WAKE_COOLDOWN_MS = 5 * 60 * 1000; // 中途覚醒を再カウントしない時間 (5分)

    let fallAsleepTimeDetected = null; // 検知された入眠時刻
    let wakeUpCount = 0; // (v17) 中途覚醒回数
    let lastWakeUpTime = 0; // (v17) 最後に覚醒検知した時刻
    
    // カレンダー関連 (v16)
    let currentCalendarDate = new Date(); // カレンダーの表示月
    let allSleepLogs = []; // 全睡眠ログ（カレンダー描画・グラフ用）
    
    // (★) グラフ関連
    let sleepTrendsChart = null; // 睡眠推移グラフのインスタンス
    let weeklyAverageChart = null; // 曜日別平均グラフのインスタンス
    
    // QRスキャナー関連
    let qrScanner = null; // QRスキャナーのインスタンス
    let qrVideo = null; // ビデオストリーム
    let qrScanMode = 'register'; // 'register' (登録) or 'mission' (ミッション)

    // ▼▼▼ ステップ1: ここから追加 ▼▼▼
    // 新ミッション用変数
    let scannerReqId = null; 
    let videoStream = null; 
    let scanMode = 'none'; // 'qr-register', 'qr-mission', 'color-mission'
    let targetColor = 'red'; // カラーハント用

    // ■ 修正: ミッション用拡張データ (色・お題・システムメッセージ・ボタン)
    const MISSION_DATA = {
        ja: {
            colors: { red: "赤 (Red)", blue: "青 (Blue)", green: "緑 (Green)" },
            quotes: ["早起きは三文の徳", "果報は寝て待て", "春眠暁を覚えず", "明日のために今日寝る", "二度寝は悪魔の誘惑", "質の高い睡眠が人生を変える"],
            msgs: {
                wrong: "答えが違います！",
                camera_err: "カメラ起動失敗。ミッションをスキップします。",
                mem_turn: "あなたの番です！",
                mem_fail: "失敗... やり直し！",
                mem_ok: "正解！",
                push: "押せ！"
            }
        },
        en: {
            colors: { red: "Red", blue: "Blue", green: "Green" },
            quotes: ["The early bird catches the worm.", "Sleep is the best meditation.", "Early to bed and early to rise.", "A good laugh and a long sleep.", "Sleep is for the strong.", "Dream big, sleep tight."],
            msgs: {
                wrong: "Wrong answer!",
                camera_err: "Camera failed. Skipping mission.",
                mem_turn: "Your turn!",
                mem_fail: "Fail... Retry!",
                mem_ok: "Correct!",
                push: "PUSH!"
            }
        },
        ko: {
            colors: { red: "빨강 (Red)", blue: "파랑 (Blue)", green: "초록 (Green)" },
            quotes: ["일찍 일어나는 새가 벌레를 잡는다.", "잠이 보약이다.", "미인은 잠꾸러기.", "내일을 위해 오늘은 잔다.", "숙면은 최고의 명상이다.", "꿈을 꾸기 위해 잠을 자라."],
            msgs: {
                wrong: "틀렸습니다!",
                camera_err: "카메라 오류. 건너뜁니다.",
                mem_turn: "당신 차례입니다!",
                mem_fail: "실패... 다시!",
                mem_ok: "정답!",
                push: "PUSH!"
            }
        },
        zh: {
            colors: { red: "红色 (Red)", blue: "蓝色 (Blue)", green: "绿色 (Green)" },
            quotes: ["早起的鸟儿有虫吃", "休息是为了走更远的路", "春眠不觉晓", "日出而作，日入而息", "睡眠是最好的药物", "好梦伴你入睡"],
            msgs: {
                wrong: "回答错误！",
                camera_err: "相机启动失败。跳过任务。",
                mem_turn: "轮到你了！",
                mem_fail: "失败... 重试！",
                mem_ok: "正确！",
                push: "按！"
            }
        },
        es: {
            colors: { red: "Rojo", blue: "Azul", green: "Verde" },
            quotes: ["A quien madruga, Dios le ayuda.", "El sueño es la mejor medicina.", "Consultar con la almohada.", "Mañana será otro día.", "Dormir como un tronco.", "Sueña en grande."],
            msgs: {
                wrong: "¡Respuesta incorrecta!",
                camera_err: "Fallo de cámara. Omitiendo.",
                mem_turn: "¡Tu turno!",
                mem_fail: "¡Fallo... Reintentar!",
                mem_ok: "¡Correcto!",
                push: "¡PULSA!"
            }
        },
        fr: {
            colors: { red: "Rouge", blue: "Bleu", green: "Vert" },
            quotes: ["L'avenir appartient à ceux qui se lèvent tôt.", "La nuit porte conseil.", "Dormir comme un loir.", "Le sommeil est d'or.", "Fais de beaux rêves.", "Repose-toi pour mieux repartir."],
            msgs: {
                wrong: "Mauvaise réponse !",
                camera_err: "Erreur caméra. Mission ignorée.",
                mem_turn: "À vous !",
                mem_fail: "Échec... Réessayez !",
                mem_ok: "Correct !",
                push: "APPUIE !"
            }
        },
        de: {
            colors: { red: "Rot", blue: "Blau", green: "Grün" },
            quotes: ["Morgenstund hat Gold im Mund.", "Schlaf ist die beste Medizin.", "Träume süß.", "Der frühe Vogel fängt den Wurm.", "Schlaf gut, träum was Schönes.", "In der Ruhe liegt die Kraft."],
            msgs: {
                wrong: "Falsche Antwort!",
                camera_err: "Kamerafehler. Überspringen.",
                mem_turn: "Du bist dran!",
                mem_fail: "Fehler... Nochmal!",
                mem_ok: "Richtig!",
                push: "DRÜCKEN!"
            }
        },
        pt: {
            colors: { red: "Vermelho", blue: "Azul", green: "Verde" },
            quotes: ["Deus ajuda quem cedo madruga.", "O sono é o melhor remédio.", "Dormir como uma pedra.", "Amanhã é um novo dia.", "Bons sonhos.", "Descanse para vencer."],
            msgs: {
                wrong: "Resposta errada!",
                camera_err: "Erro na câmera. Pulando.",
                mem_turn: "Sua vez!",
                mem_fail: "Falha... Tente de novo!",
                mem_ok: "Correto!",
                push: "APERTE!"
            }
        }
    };
    
    // 連打用
    let mashTimerInterval = null;
    let mashCountGoal = 50;
    let currentMashCount = 0;

    // 記憶パネル用
    let memorySequence = []; 
    let userSequence = []; 
    let memoryLevel = 4; 
    // ▲▲▲ ステップ1: ここまで ▲▲▲


    // --- 2. HTML要素の取得 ---
    
    // アラームリスト・編集ページ
    const alarmListEl = document.getElementById('alarm-list');
    const showAlarmEditorButton = document.getElementById('show-alarm-editor-button');
    const alarmEditorPage = document.getElementById('alarm-editor-page');
    const cancelAlarmButton = document.getElementById('cancel-alarm-button');
    const saveAlarmButton = document.getElementById('save-alarm-button');
    const editorTitle = alarmEditorPage.querySelector('.editor-title');
    
    // アラーム編集フォーム
    const editorTime = document.getElementById('editor-alarm-time');
    const editorType = document.getElementById('editor-alarm-type');
    const editorDayPicker = document.getElementById('editor-day-picker');
    const dayToggles = editorDayPicker.querySelectorAll('.day-toggle');
    const snoozeIntervalPicker = document.getElementById('snooze-interval-picker');
    const snoozeIntervalButtons = snoozeIntervalPicker.querySelectorAll('.interval-button');
    const snoozeCountPicker = document.getElementById('snooze-count-picker');
    const editorAlarmSound = document.getElementById('editor-alarm-sound'); // (v11)
    const previewAlarmSoundBtn = document.getElementById('preview-alarm-sound'); // (v11)
    
    // ミッション設定
    const missionPicker = document.getElementById('mission-picker');
    const calcSettings = document.getElementById('calc-settings');
    const calcDifficultyPicker = document.getElementById('calc-difficulty-picker');
    const shakeSettings = document.getElementById('shake-settings');
    const shakeCountPicker = document.getElementById('shake-count-picker');
    const shakeCountValueDisplay = document.getElementById('shake-count-value-display');
    const registerQrButton = document.getElementById('register-qr-button');
    
    // アラーム音源 (HTMLから)
    const alarmPlayer = document.getElementById('alarm-player');
    
    // アラーム発火モーダル (標準)
    const alarmModal = document.getElementById('alarm-modal');
    const alarmModalTime = document.getElementById('alarm-modal-time');
    const snoozeAlarmButton = document.getElementById('snooze-alarm-button');
    const stopAlarmButton = document.getElementById('stop-alarm-button');
    
    // 計算ミッションモーダル
    const missionModal = document.getElementById('mission-modal');
    const missionQuestion = document.getElementById('mission-question');
    const missionAnswer = document.getElementById('mission-answer');
    const missionSubmitButton = document.getElementById('mission-submit-button');
    
    // シェイクミッションモーダル
    const shakeMissionModal = document.getElementById('shake-mission-modal');
    const shakeCountNumber = document.getElementById('shake-count-number');
    let shakeCountGoal = 30; // シェイク目標回数
    let currentShakeCount = 0; // 現在のシェイク回数
    let lastShakeTime = 0;
    const SHAKE_THRESHOLD = 60; // シェイク検知の閾値
    
    // QRスキャナーモーダル
    const qrScannerModal = document.getElementById('qr-scanner-modal');
    const qrScannerTitle = document.getElementById('qr-scanner-title');
    const qrMessageDisplay = document.getElementById('qr-message-display');
    const qrVideoEl = document.getElementById('qr-scanner-video');
    const qrCanvasEl = document.getElementById('qr-scanner-canvas');
    const qrCancelButton = document.getElementById('qr-cancel-button');

    // ▼▼▼ ステップ2: ここから追加 ▼▼▼
    // カラーハント要素
    const colorMissionModal = document.getElementById('color-mission-modal');
    const colorVideoEl = document.getElementById('color-scanner-video');
    const colorCanvasEl = document.getElementById('color-scanner-canvas');
    const colorTargetName = document.getElementById('color-target-name');
    const colorTargetDisplay = document.getElementById('color-target-display');
    const colorMessageDisplay = document.getElementById('color-message-display');

    // タイピング要素
    const typingMissionModal = document.getElementById('typing-mission-modal');
    const typingTargetText = document.getElementById('typing-target-text');
    const typingInput = document.getElementById('typing-input');
    const typingSubmitButton = document.getElementById('typing-submit-button');

    // 連打要素
    const mashMissionModal = document.getElementById('mash-mission-modal');
    const mashTimerVal = document.getElementById('mash-timer-val');
    const mashCountVal = document.getElementById('mash-count-val');
    const mashButton = document.getElementById('mash-button');
    // 連打設定用
    const mashSettings = document.getElementById('mash-settings');
    const mashCountPicker = document.getElementById('mash-count-picker');
    const mashCountValueDisplay = document.getElementById('mash-count-value-display');

    // 記憶パネル要素
    const memoryMissionModal = document.getElementById('memory-mission-modal');
    const memoryGrid = document.getElementById('memory-grid');
    const memoryMsg = document.getElementById('memory-msg');
    // ▲▲▲ ステップ2: ここまで ▲▲▲
    
    // 睡眠ログUI
    const sleepStartView = document.getElementById('sleep-start-view');
    const sleepTrackingView = document.getElementById('sleep-tracking-view');
    const startSleepButton = document.getElementById('start-sleep-button');
    const endSleepButton = document.getElementById('end-sleep-button');
    const sleepTimerDisplay = document.getElementById('sleep-timer-display');
    const sleepDurationDisplay = document.getElementById('sleep-duration-display');
    const logListEl = document.getElementById('log-list');
    const deleteAllLogsButton = document.getElementById('delete-all-logs-button');

    // 睡眠メモモーダル (v9 / v15)
    const memoModal = document.getElementById('memo-modal');
    const memoTextarea = document.getElementById('memo-textarea');
    const memoSaveButton = document.getElementById('memo-save-button');
    const memoSkipButton = document.getElementById('memo-skip-button');
    const starRatingInput = document.querySelector('.star-rating-input'); // (v15)
    const stars = starRatingInput.querySelectorAll('.star'); // (v15)
    
    // カレンダーUI (v16)
    const calendarMonthYear = document.getElementById('calendar-month-year');
    const calendarGridBody = document.getElementById('calendar-grid-body');
    const calendarPrevMonthBtn = document.getElementById('calendar-prev-month');
    const calendarNextMonthBtn = document.getElementById('calendar-next-month');
    
    // カレンダー詳細モーダル (v16)
    const calendarDetailModal = document.getElementById('calendar-detail-modal');
    const calendarDetailDate = document.getElementById('calendar-detail-date');
    const calendarDetailList = document.getElementById('calendar-detail-list');
    const calendarDetailClose = document.getElementById('calendar-detail-close');

    // レポートモーダル (v18)
    const calendarReportBtn = document.getElementById('calendar-report-button');
    const reportModal = document.getElementById('report-modal');
    const reportTitle = document.getElementById('report-title');
    const reportAvgTime = document.getElementById('report-avg-time');
    const reportAvgEfficiency = document.getElementById('report-avg-efficiency');
    const reportAvgQuality = document.getElementById('report-avg-quality');
    const reportBestBgm = document.getElementById('report-best-bgm');
    const reportBestDay = document.getElementById('report-best-day');
    const reportCloseBtn = document.getElementById('report-close-button');

    // (★) グラフキャンバス
    const trendsChartCanvas = document.getElementById('sleep-trends-chart');
    const weeklyChartCanvas = document.getElementById('weekly-average-chart');
    
    // (★新規★) BGMランキング
    const bgmRankingContainer = document.getElementById('bgm-ranking-container');
    const bgmRankingList = document.getElementById('bgm-ranking-list');


    // --- 3. 汎用ヘルパー関数 ---
    
    /**
     * 指定IDのモーダルを表示する
     * @param {string} modalId - 'alarm-modal', 'mission-modal' など
     */
    function showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    /**
     * 指定IDのモーダルを非表示にする
     * @param {string} modalId - 'alarm-modal', 'mission-modal' など
     */
    function hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * hh:mm 形式の時刻をフォーマットする
     * @param {Date} date - Dateオブジェクト
     * @returns {string} "HH:MM"
     */
    function formatTime(date) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    /**
     * ミリ秒を「X時間Y分Z秒」にフォーマットする (翻訳版)
     */
    function formatDuration(ms) {
        if (ms == null || isNaN(ms)) return 'N/A';
        
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        let parts = [];
        // ★修正: 翻訳辞書の単位を使用
        if (hours > 0) parts.push(`${hours}${t('time_h')}`);
        if (minutes > 0) parts.push(`${minutes}${t('time_m')}`);
        
        if (hours === 0 && minutes === 0) {
             parts.push(`${seconds}${t('time_s')}`);
        } else if (hours === 0 && minutes < 10 && parts.length > 0) {
             parts.push(`${seconds}${t('time_s')}`);
        }

      return parts.join(' ');
    }

    /**
     * (★) ミリ秒を時間（小数）に変換
     * @param {number} ms - ミリ秒
     * @returns {number} 例: 7.5 (時間)
     */
    function msToHours(ms) {
        if (ms == null || isNaN(ms)) return null; 
        return parseFloat((ms / 3600000).toFixed(1));
    }

    // ▼▼▼ バイブレーション関数 ▼▼▼
    /**
     * バイブレーションを開始 (Androidのみ)
     * パターン: 1秒振動 -> 0.5秒停止 の繰り返し
     */
    function startVibration() {
        if (!navigator.vibrate) return; // 対応していない端末は無視

        // 初回の振動
        navigator.vibrate([1000, 500, 1000, 500]);

        // ループさせるためにsetIntervalを使用 (4秒おきにコマンド再送)
        if (vibrationInterval) clearInterval(vibrationInterval);
        vibrationInterval = setInterval(() => {
            navigator.vibrate([1000, 500, 1000, 500]);
        }, 3000);
    }

    /**
     * バイブレーションを停止
     */
    function stopVibration() {
        if (vibrationInterval) {
            clearInterval(vibrationInterval);
            vibrationInterval = null;
        }
        if (navigator.vibrate) {
            navigator.vibrate(0); // 0を指定すると止まる
        }
    }

    // ▼▼▼ Wake Lock (常時点灯) 関数 ▼▼▼
    async function requestWakeLock() {
        try {
            if ('wakeLock' in navigator) {
                wakeLock = await navigator.wakeLock.request('screen');
                console.log('Screen Wake Lock active');
            }
        } catch (err) {
            console.error(`${err.name}, ${err.message}`);
        }
    }
    // ▲▲▲ 追加ここまで ▲▲▲
    // ▲▲▲ 追加ここまで ▲▲▲


    // --- 4. アラーム管理 (CRUD) ---

    /**
     * アラームをLocalStorageから読み込む
     */
    function loadAlarms() {
        alarms = JSON.parse(localStorage.getItem(ALARMS_KEY)) || [];
        console.log(`Loaded ${alarms.length} alarms.`);
    }

    /**
     * アラームをLocalStorageに保存する
     */
    function saveAlarms() {
        localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
        console.log('Alarms saved.');
    }

    /**
     * アラームリストのHTMLを再描画する (v28.1 修正版)
     */
    function renderAlarmList() {
        alarmListEl.innerHTML = ''; // リストをクリア

        if (alarms.length === 0) {
            // ★修正: 翻訳メッセージを使用
            alarmListEl.innerHTML = `<p>${t('msg_no_alarm')}</p>`;
            return;
        }

        // 時刻順にソートして表示
        alarms.sort((a, b) => a.time.localeCompare(b.time));

        alarms.forEach(alarm => {
            const entry = document.createElement('div');
            entry.className = 'alarm-entry';
            entry.setAttribute('data-id', alarm.id);

            // (v12) 表示形式を変更
            // ★修正: 各テキスト生成関数で翻訳を適用
            entry.innerHTML = `
                <div class="alarm-info">
                    <div class="alarm-time">${alarm.time}</div>
                    <div class="alarm-details">
                        <span class="detail-line">🔁 ${getRepeatText(alarm)}</span>
                        <span class="detail-line">🔊 ${getSoundAndSnoozeText(alarm)}</span>
                        <span class="detail-line">🎯 ${getMissionText(alarm)}</span>
                    </div>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" class="alarm-toggle" ${alarm.enabled ? 'checked' : ''}>
                    <span class="toggle-slider"></span>
                </label>
                <button class="alarm-delete-btn">&times;</button>
            `;
            alarmListEl.appendChild(entry);
        });
    }

    // (v12) 繰り返しテキスト生成 (翻訳版)
    function getRepeatText(alarm) {
        if (alarm.type === 'one-time') return t('rep_once');
        if (alarm.type === 'daily') return t('rep_daily');
        if (alarm.type === 'custom') {
            const days = t('days'); // ['日', '月'...]
            const activeDays = alarm.days.map((isActive, i) => isActive ? days[i] : null).filter(Boolean);
            if (activeDays.length === 7) return t('rep_daily');
            if (activeDays.length === 0) return t('repeat_none');
            return activeDays.join(', ');
        }
    }

    // (v12) アラーム音とスヌーズのテキスト生成 (翻訳版)
    function getSoundAndSnoozeText(alarm) {
        // サウンド名を取得 (例: 'sounds/alarm2.mp3' -> 'サウンド2')
        // select要素から取得できない場合(アプリ初期化前など)のため、簡易マッピングを使用
        let soundName = t('sound_def');
        if (alarm.sound.includes('alarm2')) soundName = t('sound_2');
        else if (alarm.sound.includes('alarm3')) soundName = t('sound_3');
        
        // ★修正: 「スヌーズ: 5分 / 10回」などを翻訳
        const snoozeLabel = t('snooze_label') || "Snooze";
        const minStr = t('time_m') || "m";
        const countStr = t('count_suffix') || "x";
        
        const snoozeText = `${snoozeLabel}: ${alarm.snoozeInterval}${minStr} / ${alarm.snoozeCount}${countStr}`;
        return `${soundName}, ${snoozeText}`;
    }

    // (v19修正) ミッションテキスト生成 (翻訳版)
    function getMissionText(alarm) {
        const s = alarm.missionSettings || {};
        const suffix = t('count_suffix') || "";

        switch (alarm.mission) {
            case 'none': return t('mis_none_short'); // "なし"
            
            // 既存のミッション
            case 'calc': 
                const diffMap = {
                    'very_easy': t('diff_easy'), // 簡易化のためEasyにマップ
                    'easy': t('diff_easy'), 
                    'medium': t('diff_norm'), 
                    'slightly_hard': t('diff_hard'), 
                    'hard': t('diff_hard'), 
                    'very_hard': t('diff_hard')
                };
                return `${t('mis_calc')} (${diffMap[s.calcDifficulty] || t('diff_norm')})`;
            
            case 'shake': 
                return `${t('mis_shake')} (${s.shakeCount}${suffix})`;
            
            case 'qr': 
                return t('mis_qr');
            
            // 新ミッション
            case 'color': 
                return t('mis_color');
            case 'typing': 
                return t('mis_typing');
            case 'mash': 
                return `${t('mis_mash')} (${s.mashCount || 50}${suffix})`;
            case 'memory': 
                return t('mis_memory');

            default: return t('mis_none_short');
        }
    }

    /**
     * アラームリストのイベント処理（編集、削除、トグル）
     * ★修正: トグル操作と編集操作を分離しました
     */
    // 1. クリックイベント (編集・削除用: 翻訳版)
    alarmListEl.addEventListener('click', (e) => {
        if (e.target.closest('.toggle-switch')) return;

        const entry = e.target.closest('.alarm-entry');
        if (!entry) return;
        const alarmId = entry.dataset.id;
        
        // 削除ボタン
        if (e.target.closest('.alarm-delete-btn')) {
            // ★修正: 翻訳メッセージ
            if (confirm(t('msg_del_alarm'))) {
                alarms = alarms.filter(a => a.id !== alarmId);
                saveAlarms();
                renderAlarmList();
            }
            return;
        }

        // それ以外（背景など）をクリックしたら編集画面へ
        openAlarmEditor(alarmId);
    });

    // 2. 変更イベント (トグルスイッチのON/OFF用)
    alarmListEl.addEventListener('change', (e) => {
        if (e.target.classList.contains('alarm-toggle')) {
            const entry = e.target.closest('.alarm-entry');
            const alarmId = entry.dataset.id;
            const alarm = alarms.find(a => a.id === alarmId);
            if (alarm) {
                alarm.enabled = e.target.checked;
                saveAlarms();
                console.log(`Alarm ${alarmId} ${alarm.enabled ? 'enabled' : 'disabled'}`);
            }
        }
    });

    /**
     * アラーム編集ページを開く (v28.1 修正: 翻訳対応)
     */
    function openAlarmEditor(alarmId = null) {
        const suffix = t('count_suffix'); // "回" などの単位

        // ★追加: 曜日ボタンのテキストを翻訳辞書から適用
        const daysShort = t('days'); // ['日', '月', ...]
        if (daysShort && daysShort.length === 7) {
            const dayBtns = editorDayPicker.querySelectorAll('.day-toggle');
            dayBtns.forEach((btn, index) => {
                if (daysShort[index]) btn.textContent = daysShort[index];
            });
        }

        if (alarmId) {
            // --- 編集モード ---
            const alarm = alarms.find(a => a.id === alarmId);
            if (!alarm) return;
            
            // ★修正: 翻訳辞書を使用
            editorTitle.textContent = t('title_edit');
            alarmEditorPage.dataset.editingId = alarmId;
            
            editorTime.value = alarm.time;
            editorType.value = alarm.type;
            
            // 曜日
            alarm.days.forEach((isActive, i) => {
                const btn = editorDayPicker.querySelector(`.day-toggle[data-day="${i}"]`);
                if (isActive) btn.classList.add('active');
                else btn.classList.remove('active');
            });
            
            // スヌーズ
            snoozeIntervalButtons.forEach(btn => {
                btn.classList.toggle('active', parseInt(btn.dataset.value) === alarm.snoozeInterval);
            });
            snoozeCountPicker.value = alarm.snoozeCount;
            editorAlarmSound.value = alarm.sound;

            // ミッション設定の復元
            missionPicker.value = alarm.mission;
            if (alarm.mission === 'calc') {
                calcDifficultyPicker.value = alarm.missionSettings.calcDifficulty;
            }
            if (alarm.mission === 'shake') {
                shakeCountPicker.value = alarm.missionSettings.shakeCount;
                shakeCountValueDisplay.textContent = `${alarm.missionSettings.shakeCount}${suffix}`;
            }
            if (alarm.mission === 'mash') {
                const count = alarm.missionSettings.mashCount || 50;
                mashCountPicker.value = count;
                mashCountValueDisplay.textContent = `${count}${suffix}`;
            }
            
        } else {
            // --- 新規作成モード ---
            // ★修正: 翻訳辞書を使用
            editorTitle.textContent = t('title_add');
            alarmEditorPage.dataset.editingId = '';
            
            const now = new Date();
            now.setMinutes(now.getMinutes() + 1);
            editorTime.value = formatTime(now);
            editorType.value = 'one-time';
            dayToggles.forEach(btn => btn.classList.remove('active'));
            snoozeIntervalButtons.forEach(btn => btn.classList.toggle('active', parseInt(btn.dataset.value) === 5));
            snoozeCountPicker.value = '10';
            editorAlarmSound.value = 'sounds/alarm.mp3';
            
            // ミッション初期値
            missionPicker.value = 'none';
            calcDifficultyPicker.value = 'medium';
            shakeCountPicker.value = 30;
            shakeCountValueDisplay.textContent = `30${suffix}`;
            mashCountPicker.value = 50;
            mashCountValueDisplay.textContent = `50${suffix}`;
        }
        
        updateEditorUIVisibility();
        alarmEditorPage.classList.add('visible');
    }

    /**
     * アラーム編集ページを閉じる
     */
    function closeAlarmEditor() {
        stopAlarmPreview();
        alarmEditorPage.classList.remove('visible');
    }

    /**
     * アラームを保存する
     */
    function saveAlarm() {
        const editingId = alarmEditorPage.dataset.editingId;
        
        // スヌーズ間隔を取得
        const activeIntervalBtn = snoozeIntervalPicker.querySelector('.interval-button.active');
        const snoozeInterval = activeIntervalBtn ? parseInt(activeIntervalBtn.dataset.value) : 5;
        
        // 曜日を取得
        const selectedDays = Array.from(dayToggles).map(btn => btn.classList.contains('active'));

        const newAlarm = {
            id: editingId || `alarm_${new Date().getTime()}`,
            time: editorTime.value,
            type: editorType.value,
            days: selectedDays,
            snoozeInterval: snoozeInterval,
            snoozeCount: parseInt(snoozeCountPicker.value),
            sound: editorAlarmSound.value,
            mission: missionPicker.value,
            missionSettings: {
                calcDifficulty: calcDifficultyPicker.value,
                shakeCount: parseInt(shakeCountPicker.value),
                mashCount: parseInt(mashCountPicker.value),
            },
            enabled: true,
            oneTimeFired: false
        };

        if (editingId) {
            alarms = alarms.map(a => a.id === editingId ? newAlarm : a);
        } else {
            alarms.push(newAlarm);
        }

        saveAlarms();
        renderAlarmList();
        closeAlarmEditor();
    }
    
    // --- 5. アラーム編集ページのUIイベント ---

    // 「+」ボタン
    showAlarmEditorButton.addEventListener('click', () => openAlarmEditor(null));
    // 「キャンセル」ボタン
    cancelAlarmButton.addEventListener('click', closeAlarmEditor);
    // 「保存」ボタン
    saveAlarmButton.addEventListener('click', saveAlarm);

    /**
     * 編集ページのUI表示を更新する（曜日ピッカー、ミッション設定）
     */
    function updateEditorUIVisibility() {
        // 曜日ピッカー
        editorDayPicker.classList.toggle('visible', editorType.value === 'custom');
        
        // ミッション設定
        const selectedMission = missionPicker.value;
        calcSettings.classList.toggle('visible', selectedMission === 'calc');
        shakeSettings.classList.toggle('visible', selectedMission === 'shake');
        // ▼▼▼ ステップ3-A: ここに追加 ▼▼▼
        mashSettings.classList.toggle('visible', selectedMission === 'mash'); 
        registerQrButton.style.display = (selectedMission === 'qr') ? 'block' : 'none'; // (既存の行があれば上書きでOK)
        // ▲▲▲ ステップ3-A: ここまで ▲▲▲
        registerQrButton.style.display = (selectedMission === 'qr') ? 'block' : 'none';
    }

    // 繰り返しタイプ変更時
    editorType.addEventListener('change', updateEditorUIVisibility);
    // ミッションタイプ変更時
    missionPicker.addEventListener('change', updateEditorUIVisibility);

    // 曜日トグル
    dayToggles.forEach(btn => {
        btn.addEventListener('click', () => btn.classList.toggle('active'));
    });
    
    // スヌーズ間隔トグル
    snoozeIntervalButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            snoozeIntervalButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // シェイク回数スライダー (翻訳対応)
    shakeCountPicker.addEventListener('input', (e) => {
        shakeCountValueDisplay.textContent = `${e.target.value}${t('count_suffix')}`;
    });

    // 連打回数スライダー (翻訳対応)
    if(mashCountPicker) {
        mashCountPicker.addEventListener('input', (e) => {
            mashCountValueDisplay.textContent = `${e.target.value}${t('count_suffix')}`;
        });
    }
    // ▲▲▲ ステップ3-B: ここまで ▲▲▲

    // (v11) アラーム音試聴ボタン (翻訳版)
    previewAlarmSoundBtn.addEventListener('click', () => {
        if (previewAudio.paused) {
            // 再生
            previewAudio.src = editorAlarmSound.value; 
            previewAudio.loop = true;
            previewAudio.play();
            // ★修正
            previewAlarmSoundBtn.textContent = t('btn_stop');
            previewAlarmSoundBtn.classList.add('stop-preview');
        } else {
            // 停止
            stopAlarmPreview();
        }
    });

    // (v12) 試聴停止の共通関数 (翻訳版)
    function stopAlarmPreview() {
        if (!previewAudio.paused) {
            previewAudio.pause();
            previewAudio.currentTime = 0;
            // ★修正
            previewAlarmSoundBtn.textContent = t('btn_preview');
            previewAlarmSoundBtn.classList.remove('stop-preview');
        }
    }

    // --- 6. アラームチェックと発火ロジック ---

   /**
     * アラームチェックを開始する（1秒ごと）
     */
    function startAlarmCheckInterval() {
        if (alarmCheckInterval) {
            clearInterval(alarmCheckInterval);
        }
        
        // ★修正: 10000(10秒) -> 1000(1秒) に変更して監視を強化
        alarmCheckInterval = setInterval(checkAlarms, 1000); 
        checkAlarms(); // 起動時にもチェック
        console.log("Alarm check interval started (1s).");
    }

    /**
     * 現在時刻とアラーム設定を照合する
     * (v23修正: スリープによる時刻飛び越え対策として、3分間の猶予を持たせる)
     */
    function checkAlarms() {
        // すでにアラームが鳴動中（またはミッション中）ならチェックしない
        if (activeAlarmId) {
            return;
        }

        const now = new Date();
        const currentDay = now.getDay(); // 0 (日) - 6 (土)
        const todayStr = now.toLocaleDateString('ja-JP'); // "YYYY/MM/DD"

        for (const alarm of alarms) {
            if (!alarm.enabled) {
                continue;
            }

            // --- 1. 時刻のズレ（ラグ）を許容する判定ロジック ---
            // アラーム設定時刻を今日のDateオブジェクトに変換
            const [h, m] = alarm.time.split(':').map(Number);
            const alarmTimeDate = new Date();
            alarmTimeDate.setHours(h, m, 0, 0);

            // 現在時刻との差分 (ミリ秒) を計算
            const diffMs = now.getTime() - alarmTimeDate.getTime();

            // 「設定時刻を過ぎている(>=0)」かつ「3分(180000ms)以内」ならヒットとする
            // ※これにより、スマホがスリープして07:00をまたいで07:02に復帰しても鳴ります
            const isTimeMatch = (diffMs >= 0 && diffMs < 180000);

            if (!isTimeMatch) {
                continue;
            }

            // --- 2. 二重発動防止チェック ---
            // 幅を持たせたため、「今日この時間の分」が既に発動済みかチェックする
            const fireSignature = `${todayStr}_${alarm.time}`; // 例: "2025/11/21_07:00"
            if (alarm.lastFiredSignature === fireSignature) {
                continue;
            }

            // --- 3. 曜日などの条件チェック ---
            let shouldFire = false;

            if (alarm.type === 'one-time') {
                if (!alarm.oneTimeFired) {
                    shouldFire = true;
                }
            } else if (alarm.type === 'daily') {
                shouldFire = true;
            } else if (alarm.type === 'custom') {
                if (alarm.days[currentDay]) {
                    shouldFire = true;
                }
            }

            if (shouldFire) {
                console.log(`Firing alarm ${alarm.id} at ${now.toLocaleTimeString()} (Lag: ${diffMs}ms)`);

                // ★発動済み署名を記録（これで今日はもうこの時間には鳴らない）
                alarm.lastFiredSignature = fireSignature;

                // 一回限りの場合はOFFにする処理
                if (alarm.type === 'one-time') {
                    alarm.oneTimeFired = true;
                    alarm.enabled = false;
                }

                saveAlarms();      // 状態変更(oneTimeFired, lastFiredSignature)を保存
                renderAlarmList(); // リスト更新
                triggerAlarm(alarm);

                // 同時に複数のアラームが重なった場合、混乱を防ぐため1回につき1つだけ処理して抜ける
                break;
            }
        }
    }

   /**
     * アラームを発火させる (翻訳対応版: ボタン名対応)
     */
    function triggerAlarm(alarm) {
        if (snoozeTimeoutId) {
            clearTimeout(snoozeTimeoutId);
            snoozeTimeoutId = null;
        }
        
        activeAlarmId = alarm.id;
        activeMission = alarm.mission;
        snoozeCountRemaining = alarm.snoozeCount;
        
        alarmPlayer.src = alarm.sound;
        alarmPlayer.play().catch(e => console.error("Alarm play failed:", e));

        startVibration();

        // ★追加: アラームモーダルのボタンテキスト翻訳
        const stopBtn = document.getElementById('stop-alarm-button');
        const snoozeBtn = document.getElementById('snooze-alarm-button');
        
        if (stopBtn) stopBtn.textContent = t('btn_stop') || "Stop";
        if (snoozeBtn) {
            // 例: "スヌーズ (5分)"
            const label = t('snooze_label') || "Snooze";
            const minUnit = t('time_m') || "m";
            snoozeBtn.textContent = `${label} (${alarm.snoozeInterval}${minUnit})`;
        }

        switch (alarm.mission) {
            case 'calc':
                setupCalcMission(alarm.missionSettings.calcDifficulty);
                showModal('mission-modal');
                break;
            case 'shake':
                setupShakeMission(alarm.missionSettings.shakeCount);
                showModal('shake-mission-modal');
                break;
            case 'qr':
                setupQrMission();
                showModal('qr-scanner-modal');
                break;
            case 'color':
                setupColorMission();
                break;
            case 'typing':
                setupTypingMission();
                break;
            case 'mash':
                setupMashMission(alarm.missionSettings.mashCount || 50);
                break;
            case 'memory':
                setupMemoryMission();
                break;
            case 'none':
            default:
                alarmModalTime.textContent = alarm.time;
                snoozeAlarmButton.style.display = (snoozeCountRemaining > 0) ? 'block' : 'none';
                
                // "時間です！"の翻訳適用
                const ps = alarmModal.querySelectorAll('p');
                ps.forEach(p => {
                    if (p !== alarmModalTime && !p.classList.contains('alarm-modal-time-display')) {
                        p.textContent = t('msg_time_is_up');
                    }
                });

                showModal('alarm-modal');
                break;
        }
    }
    
    /**
     * 全てのアラーム関連のモーダルを閉じ、音を止める
     */
    function stopActiveAlarm() {
        console.log("Stopping active alarm and missions.");
        
        alarmPlayer.pause();
        alarmPlayer.currentTime = 0;

        stopVibration();
        
        // スヌーズタイマーをクリア
        if (snoozeTimeoutId) {
            clearTimeout(snoozeTimeoutId);
            snoozeTimeoutId = null;
        }

        // 全モーダルを閉じる
        hideModal('alarm-modal');
        hideModal('mission-modal');
        hideModal('shake-mission-modal');
        hideModal('qr-scanner-modal');
        hideModal('color-mission-modal');
        hideModal('typing-mission-modal');
        hideModal('mash-mission-modal');
        hideModal('memory-mission-modal');

        // ミッション停止処理
        if (activeMission === 'shake') {
            stopShakeMission();
        }
        
        // カメラとタイマーの停止
        if (activeMission === 'qr') stopQrScanner(); 
        if (scanMode !== 'none') stopScanner();
        if (mashTimerInterval) clearInterval(mashTimerInterval);

        // アクティブ状態をリセット
        activeAlarmId = null;
        activeMission = null;
        snoozeCountRemaining = 0;
    }

    // --- 7. 標準アラームモーダルのイベント ---

    // 「ストップ」ボタン
    stopAlarmButton.addEventListener('click', stopActiveAlarm);

    // 「スヌーズ」ボタン
    snoozeAlarmButton.addEventListener('click', () => {
        if (!activeAlarmId || snoozeCountRemaining <= 0) {
            return;
        }

        const alarm = alarms.find(a => a.id === activeAlarmId);
        if (!alarm) {
            stopActiveAlarm();
            return;
        }
        
        snoozeCountRemaining--; // スヌーズ回数を減らす
        console.log(`Snooze activated. ${snoozeCountRemaining} snoozes left.`);

        // アラーム音を止め、モーダルを隠す
        alarmPlayer.pause();

        stopVibration();

        hideModal('alarm-modal');
        
        // スヌーズタイマーをセット
        const snoozeMinutes = alarm.snoozeInterval;
        snoozeTimeoutId = setTimeout(() => {
            console.log("Snooze time over. Retriggering alarm.");
            // 再度アラームを発火（ミッションなしの標準モーダルで）
            alarmPlayer.play();
            alarmModalTime.textContent = formatTime(new Date()); // 現在時刻を表示
            snoozeAlarmButton.style.display = (snoozeCountRemaining > 0) ? 'block' : 'none';
            showModal('alarm-modal');
            
            // (v6) スヌーズ時には activeMission を 'none' 扱いにする
            // (ミッションは初回のみ)
            activeMission = 'none'; 

        }, snoozeMinutes * 60 * 1000);
        // }, snoozeMinutes * 1000); // デバッグ用: 秒
    });


    // --- 8. ミッションロジック ---

    /// 8a. 計算ミッション (翻訳版)
    function setupCalcMission(difficulty) {
        let q = '', a = 0;
        let n1, n2, n3;

        // ★追加: 翻訳適用
        const modal = document.getElementById('mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_calc');
            modal.querySelector('p').textContent = t('desc_calc');
            document.getElementById('mission-submit-button').textContent = t('btn_answer');
        }

        switch (difficulty) {
            case 'very_easy': // 1桁 + 1桁
                n1 = Math.floor(Math.random() * 9) + 1;
                n2 = Math.floor(Math.random() * 9) + 1;
                a = n1 + n2;
                q = `${n1} + ${n2} = ?`;
                break;
            // ... (計算ロジックは変更なしのため省略。very_easy以降のcaseはそのまま維持してください) ...
            case 'easy':
                n1 = Math.floor(Math.random() * 90) + 10;
                n2 = Math.floor(Math.random() * 9) + 1;
                if (Math.random() > 0.5) { a = n1 + n2; q = `${n1} + ${n2} = ?`; }
                else { a = n1 - n2; q = `${n1} - ${n2} = ?`; }
                break;
            case 'medium':
                n1 = Math.floor(Math.random() * 90) + 10;
                n2 = Math.floor(Math.random() * 90) + 10;
                a = n1 + n2;
                q = `${n1} + ${n2} = ?`;
                break;
            case 'slightly_hard':
                n1 = Math.floor(Math.random() * 90) + 10;
                n2 = Math.floor(Math.random() * 90) + 10;
                n3 = Math.floor(Math.random() * 90) + 10;
                a = n1 + n2 + n3;
                q = `${n1} + ${n2} + ${n3} = ?`;
                break;
            case 'hard':
                n1 = Math.floor(Math.random() * 40) + 10; 
                n2 = Math.floor(Math.random() * 40) + 10;
                a = n1 * n2;
                q = `${n1} × ${n2} = ?`;
                break;
            case 'very_hard':
                n1 = Math.floor(Math.random() * 900) + 100;
                n2 = Math.floor(Math.random() * 90) + 10;
                a = n1 * n2;
                q = `${n1} × ${n2} = ?`;
                break;
            default:
                n1 = 5; n2 = 3; a = 8; q = '5 + 3 = ?';
                break;
        }

        calcAnswer = a;
        missionQuestion.textContent = q;
        missionAnswer.value = '';
    }

    missionSubmitButton.addEventListener('click', () => {
        const answer = parseInt(missionAnswer.value, 10);
        if (answer === calcAnswer) {
            // 正解
            stopActiveAlarm();
        } else {
            // 不正解 (翻訳対応)
            const lang = localStorage.getItem('appLanguage') || 'ja';
            const msg = MISSION_DATA[lang]?.msgs?.wrong || "Wrong answer!";
            alert(msg);
            missionAnswer.value = '';
        }
    });

    // 8b. シェイクミッション (翻訳版)
    function setupShakeMission(count) {
        shakeCountGoal = count;
        currentShakeCount = 0;
        lastShakeTime = new Date().getTime();
        shakeCountNumber.textContent = shakeCountGoal;
        
        // ★追加: 翻訳適用
        const modal = document.getElementById('shake-mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_shake');
            modal.querySelector('p').textContent = t('desc_shake');
            
            // 残り回数のテキスト (例: "残り 30 回")
            const countTextDiv = document.getElementById('shake-count-display');
            if(countTextDiv) {
                // HTML構造を維持しつつテキスト部分だけ更新
                // childNodes[0] = "残り " (テキストノード)
                // childNodes[1] = <span> (数字)
                // childNodes[2] = " 回" (テキストノード)
                if(countTextDiv.childNodes.length >= 3) {
                    countTextDiv.childNodes[0].textContent = (t('lbl_remaining') || '残り') + ' ';
                    countTextDiv.childNodes[2].textContent = ' ' + (t('count_suffix') || '回');
                }
            }
            modal.querySelector('.shake-mission-note').textContent = t('desc_shake_note');
        }

        if ('DeviceMotionEvent' in window) {
            window.addEventListener('devicemotion', handleShake);
        } else {
            alert(t('err_no_sensor'));
            stopActiveAlarm();
        }
    }
    
    function handleShake(event) {
        // ミッションが実行中でなければ何もしない
        if (activeMission !== 'shake') return;

        const now = new Date().getTime();
        // (v6) 0.1秒(100ms)以内の連続検知は無視 (チャタリング防止)
        if (now - lastShakeTime < 100) return; 

        const accel = event.accelerationIncludingGravity;
        
        // 3軸の加速度の合計 (簡易的な強度)
        const strength = Math.abs(accel.x) + Math.abs(accel.y) + Math.abs(accel.z);
        
        if (strength > SHAKE_THRESHOLD) {
            currentShakeCount++;
            lastShakeTime = now;
            
            const remaining = shakeCountGoal - currentShakeCount;
            shakeCountNumber.textContent = remaining;
            
            if (remaining <= 0) {
                // ミッションクリア
                stopActiveAlarm();
            }
        }
    }
    
    function stopShakeMission() {
        window.removeEventListener('devicemotion', handleShake);
        console.log("Shake mission listener removed.");
    }
    
    // 8c. QRコードミッション
    
    // QRコード登録ボタン (翻訳版)
    registerQrButton.addEventListener('click', () => {
        // (v6) アラーム編集ページを一時的に非表示
        alarmEditorPage.style.display = 'none';
        qrScanMode = 'register';
        // ★修正: 翻訳タイトル
        startQrScanner(t('title_qr_register'));
    });

    // QRスキャナーモーダルの「キャンセル」
    qrCancelButton.addEventListener('click', () => {
        stopQrScanner();
        
        if (qrScanMode === 'register') {
            // (v6) アラーム編集ページを再表示
            alarmEditorPage.style.display = 'flex';
        } else if (qrScanMode === 'mission') {
            // (v6) ミッションをキャンセルしたら、標準のアラームモーダルに戻す
            hideModal('qr-scanner-modal');
            const alarm = alarms.find(a => a.id === activeAlarmId);
            alarmModalTime.textContent = alarm ? alarm.time : formatTime(new Date());
            snoozeAlarmButton.style.display = (snoozeCountRemaining > 0) ? 'block' : 'none';
            showModal('alarm-modal');
            activeMission = 'none'; // ミッションを解除
        }
    });

    // アラーム発火時のQRミッション設定 (翻訳版)
    function setupQrMission() {
        const registeredQrData = localStorage.getItem(QR_CODE_KEY);
        if (!registeredQrData) {
            // ★修正: 翻訳メッセージ
            alert(t('err_no_qr'));
            const alarm = alarms.find(a => a.id === activeAlarmId);
            alarmModalTime.textContent = alarm ? alarm.time : formatTime(new Date());
            snoozeAlarmButton.style.display = (snoozeCountRemaining > 0) ? 'block' : 'none';
            showModal('alarm-modal');
            activeMission = 'none';
            return;
        }
        
        qrScanMode = 'mission';
        // ★修正: タイトルを翻訳辞書(mis_qr)から取得
        startQrScanner(t('mis_qr'));
    }

    // --- analysis.js の修正ブロック ---

    /**
     * QRスキャナーを起動する (翻訳版)
     */
    async function startQrScanner(title) {
        qrScannerTitle.textContent = title;
        // ★追加: 翻訳メッセージ
        qrMessageDisplay.textContent = t('msg_color_scanning').replace('{r},', '').replace('{g},', '').replace('{b}', ''); // "Scanning..." のみを再利用または個別に定義
        
        // ★追加: キャンセルボタンの翻訳
        if(qrCancelButton) qrCancelButton.textContent = t('btn_cancel') || "Cancel";

        showModal('qr-scanner-modal');
        
        try {
            // (v6) 背面カメラ(environment)を優先して要求
            qrVideo = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            qrVideoEl.srcObject = qrVideo;
            qrVideoEl.setAttribute("playsinline", true); // iOS対応
            qrVideoEl.play();
            
            // ★追加: 翻訳メッセージ
            // "Scanning..." のような汎用メッセージを表示
            qrMessageDisplay.textContent = t('msg_color_scanning').split('...')[0] + '...'; 

            // スキャン処理を開始
            qrScanner = requestAnimationFrame(tickQrScanner);

        } catch (err) {
            console.error("Camera access failed:", err);
            qrMessageDisplay.textContent = 'Camera Error'; // 簡易エラー
            // カメラ失敗時は前面(user)カメラでリトライ
            try {
                qrVideo = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user' }
                });
                qrVideoEl.srcObject = qrVideo;
                qrVideoEl.setAttribute("playsinline", true);
                qrVideoEl.play();
                qrScanner = requestAnimationFrame(tickQrScanner);
            } catch (err2) {
                console.error("Fallback camera access failed:", err2);
                qrMessageDisplay.textContent = 'Camera Error';
            }
        }
    }

    /**
     * QRスキャナーを停止する
     */
    function stopQrScanner() {
        if (qrScanner) {
            cancelAnimationFrame(qrScanner);
            qrScanner = null;
        }
        if (qrVideo) {
            qrVideo.getTracks().forEach(track => track.stop());
            qrVideo = null;
            qrVideoEl.srcObject = null;
        }
        hideModal('qr-scanner-modal');
        console.log("QR Scanner stopped.");
    }
    
    /**
     * QRコードのスキャン処理（フレームごと）
     */
    function tickQrScanner() {
        if (!qrVideo || qrVideoEl.readyState !== qrVideoEl.HAVE_ENOUGH_DATA) {
            qrScanner = requestAnimationFrame(tickQrScanner); // 準備ができるまで待つ
            return;
        }

        const canvas = qrCanvasEl.getContext('2d');
        qrCanvasEl.height = qrVideoEl.videoHeight;
        qrCanvasEl.width = qrVideoEl.videoWidth;
        canvas.drawImage(qrVideoEl, 0, 0, qrCanvasEl.width, qrCanvasEl.height);
        
        const imageData = canvas.getImageData(0, 0, qrCanvasEl.width, qrCanvasEl.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
        });

        if (code) {
            // --- QRコードを検知 ---
            console.log("QR Code detected:", code.data);
            handleQrCodeResult(code.data);
            
        } else {
            // --- 未検知 ---
            qrScanner = requestAnimationFrame(tickQrScanner); // 次のフレームをスキャン
        }
    }

    /**
     * スキャンしたQRコードの結果を処理する (翻訳版)
     */
    function handleQrCodeResult(qrData) {
        if (qrScanMode === 'register') {
            // --- 登録モード ---
            // ★修正: 翻訳メッセージ (コード埋め込み)
            const confirmMsg = t('msg_confirm_qr').replace('{code}', qrData.substring(0, 50));
            
            if (confirm(confirmMsg)) {
                localStorage.setItem(QR_CODE_KEY, qrData);
                alert(t('msg_qr_registered')); // ★修正
                stopQrScanner();
                alarmEditorPage.style.display = 'flex'; // 編集ページに戻る
            } else {
                // 登録キャンセル -> スキャン継続
                qrScanner = requestAnimationFrame(tickQrScanner);
            }
            
        } else if (qrScanMode === 'mission') {
            // ... (ミッションモードの処理は既存のまま。msg_qr_successなどはUI_TEXTに追加済み)
            const registeredQrData = localStorage.getItem(QR_CODE_KEY);
            if (qrData === registeredQrData) {
                qrMessageDisplay.textContent = t('msg_qr_success'); // ★修正
                stopActiveAlarm();
            } else {
                qrMessageDisplay.textContent = t('err_qr_mismatch'); // ★修正
                setTimeout(() => {
                    if (activeMission === 'qr') {
                        qrMessageDisplay.textContent = t('msg_color_scanning'); // 汎用スキャン中メッセージ
                        qrScanner = requestAnimationFrame(tickQrScanner);
                    }
                }, 1000);
            }
        }
    }

// ▼▼▼ ステップ6: ここから追加 (新ミッションの全ロジック) ▼▼▼

    // ■ 1. カラーハント & QR共通カメラスキャナー (翻訳版修正: 完全多言語化)
    function setupColorMission() {
        scanMode = 'color-mission';
        const colors = ['red', 'blue', 'green'];
        targetColor = colors[Math.floor(Math.random() * colors.length)];
        
        // 現在の言語設定を取得
        const lang = localStorage.getItem('appLanguage') || 'ja';
        const resource = MISSION_DATA[lang] || MISSION_DATA['ja'];
        const colorName = resource.colors[targetColor] || targetColor;

        const bgColors = {red: '#ff453a', blue: '#0a84ff', green: '#30d158'};
        
        colorTargetName.textContent = colorName;
        colorTargetDisplay.style.backgroundColor = bgColors[targetColor];
        colorMessageDisplay.textContent = t('msg_color_search');
        
        const modal = document.getElementById('color-mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_color');
            modal.querySelector('p').textContent = t('desc_color');
        }

        startScanner('color-mission-modal', '');
    }

    async function startScanner(modalId, title) {
        const videoEl = (scanMode === 'color-mission') ? colorVideoEl : qrVideoEl;
        if (scanMode.startsWith('qr')) document.getElementById('qr-scanner-title').textContent = title;
        showModal(modalId);

        try {
            const constraints = { video: { facingMode: 'environment' } };
            videoStream = await navigator.mediaDevices.getUserMedia(constraints);
            videoEl.srcObject = videoStream;
            videoEl.setAttribute("playsinline", true);
            videoEl.play();
            scannerReqId = requestAnimationFrame(tickScanner);
        } catch (err) {
            console.error(err);
            // 翻訳対応: エラーメッセージ
            const lang = localStorage.getItem('appLanguage') || 'ja';
            const msg = MISSION_DATA[lang]?.msgs?.camera_err || "Camera failed.";
            alert(msg);
            stopActiveAlarm();
        }
    }

    function stopScanner() {
        if (scannerReqId) cancelAnimationFrame(scannerReqId);
        if (videoStream) {
            videoStream.getTracks().forEach(t => t.stop());
            videoStream = null;
        }
        if (scanMode === 'color-mission') colorVideoEl.srcObject = null;
        else qrVideoEl.srcObject = null;
    }

    function tickScanner() {
        if (!videoStream) return;
        const videoEl = (scanMode === 'color-mission') ? colorVideoEl : qrVideoEl;
        if (videoEl.readyState === videoEl.HAVE_ENOUGH_DATA) {
            if (scanMode.startsWith('qr')) checkQr(videoEl); 
            else if (scanMode === 'color-mission') checkColor(videoEl);
        }
        scannerReqId = requestAnimationFrame(tickScanner);
    }
    
    // 既存のQRチェック処理があれば checkQr はそのままでOKですが、
    // もし無ければ以下の checkQr も追加してください
    function checkQr(videoEl) {
         const ctx = qrCanvasEl.getContext('2d');
         qrCanvasEl.width = videoEl.videoWidth;
         qrCanvasEl.height = videoEl.videoHeight;
         ctx.drawImage(videoEl, 0, 0, qrCanvasEl.width, qrCanvasEl.height);
         const imgData = ctx.getImageData(0, 0, qrCanvasEl.width, qrCanvasEl.height);
         const code = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: 'dontInvert' });
         if (code) {
            handleQrCodeResult(code.data);
         }
    }

    function checkColor(videoEl) {
        const ctx = colorCanvasEl.getContext('2d');
        const w = 100; 
        const h = 100; 
        colorCanvasEl.width = w;
        colorCanvasEl.height = h;
        ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight, 0, 0, w, h);
        const frame = ctx.getImageData(0, 0, w, h);
        const len = frame.data.length;
        let r=0, g=0, b=0, count=0;

        for (let i = 0; i < len; i += 4 * 10) { 
            r += frame.data[i];
            g += frame.data[i+1];
            b += frame.data[i+2];
            count++;
        }
        r = Math.floor(r/count);
        g = Math.floor(g/count);
        b = Math.floor(b/count);
        
        let detected = 'unknown';
        if (r > 150 && g < 100 && b < 100) detected = 'red';
        else if (b > 130 && r < 100 && g < 150) detected = 'blue'; 
        else if (g > 130 && r < 120 && b < 120) detected = 'green';

        if (detected === targetColor) {
            colorMessageDisplay.textContent = `発見！ (${detected})`;
            colorMessageDisplay.style.color = targetColor;
            setTimeout(() => stopActiveAlarm(), 500); 
        } else {
            colorMessageDisplay.textContent = `スキャン中... (RGB: ${r},${g},${b})`;
            colorMessageDisplay.style.color = '#fff';
        }
    }

    // ■ 2. タイピングミッション (翻訳版修正: 完全多言語化)
    function setupTypingMission() {
        const modal = document.getElementById('typing-mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_typing');
            modal.querySelector('p').textContent = t('desc_typing');
            document.getElementById('typing-submit-button').textContent = t('btn_submit');
        }

        // 言語に合わせたお題リストを取得
        const lang = localStorage.getItem('appLanguage') || 'ja';
        const resource = MISSION_DATA[lang] || MISSION_DATA['ja'];
        const quoteList = resource.quotes;

        const text = quoteList[Math.floor(Math.random() * quoteList.length)];
        typingTargetText.textContent = text;
        typingInput.value = '';
        showModal('typing-mission-modal');
        typingInput.focus();
    }

    // ■ 3. 連打ミッション (翻訳版修正: 難易度調整 10秒→15秒)
    function setupMashMission(count) {
        mashCountGoal = count;
        currentMashCount = 0;
        let timeLeft = 15; // ★修正: 10秒だと厳しいので15秒に緩和
        mashTimerVal.textContent = timeLeft;
        mashCountVal.textContent = mashCountGoal;
        
        // ★追加: 翻訳適用
        const lang = localStorage.getItem('appLanguage') || 'ja';
        const modal = document.getElementById('mash-mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_mash').split(' (')[0]; 
            modal.querySelector('p').textContent = t('desc_mash');
            
            // 残り時間・残り回数のラベル
            const timerDiv = modal.querySelector('.mash-timer');
            const countDiv = modal.querySelector('.mash-count');
            
            if(timerDiv && timerDiv.childNodes.length >= 3) {
                timerDiv.childNodes[0].textContent = (t('lbl_remaining') || '残り') + ' ';
                timerDiv.childNodes[2].textContent = (t('time_s') || '秒');
            }
            if(countDiv && countDiv.childNodes.length >= 3) {
                countDiv.childNodes[0].textContent = (t('lbl_count_left') || 'あと') + ' ';
                countDiv.childNodes[2].textContent = (t('count_suffix') || '回');
            }
            
            // ボタンのテキスト更新 (PUSH!)
            const pushBtn = document.getElementById('mash-button');
            if (pushBtn) {
                pushBtn.textContent = MISSION_DATA[lang]?.msgs?.push || "PUSH!";
            }
        }

        showModal('mash-mission-modal');

        if (mashTimerInterval) clearInterval(mashTimerInterval);
        mashTimerInterval = setInterval(() => {
            timeLeft--;
            mashTimerVal.textContent = timeLeft;
            if (timeLeft <= 0) {
                // 時間切れ時のリセット処理
                timeLeft = 15; // ★修正: ここも15秒に戻す
                currentMashCount = 0;
                mashCountVal.textContent = mashCountGoal;
                alert(t('err_mash_timeout'));
            }
        }, 1000);
    }

    mashButton.addEventListener('click', () => {
        currentMashCount++;
        const remaining = mashCountGoal - currentMashCount;
        mashCountVal.textContent = remaining > 0 ? remaining : 0;
        if (currentMashCount >= mashCountGoal) {
            clearInterval(mashTimerInterval);
            stopActiveAlarm();
        }
    });

    // ■ 4. 記憶力パネルミッション (翻訳版)
    function setupMemoryMission() {
        memorySequence = [];
        userSequence = [];
        memoryLevel = 4; 
        memoryGrid.innerHTML = '';
        
        // ★追加: 翻訳適用
        const modal = document.getElementById('memory-mission-modal');
        if (modal) {
            modal.querySelector('h2').textContent = t('mis_memory');
        }
        memoryMsg.textContent = t('desc_memory');

        for(let i=0; i<9; i++){
            const div = document.createElement('div');
            div.className = 'memory-panel';
            div.dataset.idx = i;
            div.addEventListener('click', handlePanelClick);
            memoryGrid.appendChild(div);
        }
        showModal('memory-mission-modal');
        for(let i=0; i<memoryLevel; i++){
            memorySequence.push(Math.floor(Math.random()*9));
        }
        setTimeout(playMemorySequence, 1000);
    }
    function playMemorySequence() {
        let i = 0;
        memoryGrid.style.pointerEvents = 'none';
        const interval = setInterval(() => {
            if (i >= memorySequence.length) {
                clearInterval(interval);
                memoryGrid.style.pointerEvents = 'auto';
                // 翻訳対応: "あなたの番です！"
                const lang = localStorage.getItem('appLanguage') || 'ja';
                memoryMsg.textContent = MISSION_DATA[lang]?.msgs?.mem_turn || "Your turn!";
                return;
            }
            const idx = memorySequence[i];
            const panel = memoryGrid.children[idx];
            panel.classList.add('active');
            setTimeout(() => panel.classList.remove('active'), 400);
            i++;
        }, 800);
    }

    function handlePanelClick(e) {
        const lang = localStorage.getItem('appLanguage') || 'ja';
        const msgs = MISSION_DATA[lang]?.msgs || MISSION_DATA['ja'].msgs;

        const idx = parseInt(e.target.dataset.idx, 10);
        userSequence.push(idx);
        e.target.classList.add('active');
        setTimeout(() => e.target.classList.remove('active'), 200);

        const currentStep = userSequence.length - 1;
        if (userSequence[currentStep] !== memorySequence[currentStep]) {
            e.target.classList.add('error');
            // 翻訳対応: "失敗..."
            memoryMsg.textContent = msgs.mem_fail;
            setTimeout(() => {
                e.target.classList.remove('error');
                setupMemoryMission(); 
            }, 1000);
            return;
        }
        if (userSequence.length === memorySequence.length) {
            // 翻訳対応: "正解！"
            memoryMsg.textContent = msgs.mem_ok;
            setTimeout(stopActiveAlarm, 500);
        }
    }
    // ▲▲▲ ステップ6: ここまで ▲▲▲

    // --- 9. 睡眠ログ機能 ---

    /**
     * 睡眠ログをLocalStorageから読み込む (復活・Safe Mode対応)
     */
    function loadLogHistory() {
        try {
            const storedLogs = localStorage.getItem(LOG_HISTORY_KEY);
            allSleepLogs = storedLogs ? JSON.parse(storedLogs) : [];
        } catch (e) {
            console.error("Logs load failed (Safe Mode?):", e);
            allSleepLogs = [];
        }
    }

    /**
     * 睡眠ログリストのHTMLを再描画する (翻訳版)
     */
    function renderLogHistory() {
        if(!logListEl) return;
        logListEl.innerHTML = '';
        const validLogs = allSleepLogs.filter(l => l && l.startTime);
        
        if (validLogs.length === 0) {
            logListEl.innerHTML = '<p>No logs.</p>';
            return;
        }

        // 新しい順にソートして最新5件を表示
        validLogs.sort((a,b)=>b.startTime-a.startTime).slice(0,5).forEach(log => {
            const d = new Date(log.startTime);
            const dateStr = `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
            
            let stats = '';
            // ★修正: 各項目を翻訳辞書で表示
            if (log.sleepEfficiency != null) {
                stats += `<p class="log-stat efficiency">${t('eff')}: <strong>${log.sleepEfficiency}%</strong></p>`;
            }
            if (log.wakeUpCount) {
                stats += `<p class="log-stat awake-count">${t('wake')}: <strong>${log.wakeUpCount}${t('count_suffix')}</strong></p>`;
            }
            
            let bgmNameRaw = (log.bgm === 'BGM不明' || log.bgm === 'BGM不明 (アプリ再起動)') ? t('unknown_bgm') : log.bgm;
            // 特殊な状態の翻訳
            if (bgmNameRaw.includes('アプリ再起動')) bgmNameRaw = t('app_restart');
            
            const bgmName = tBgm(bgmNameRaw);

            const div = document.createElement('div');
            div.className = 'log-entry';
            div.setAttribute('data-id', log.id); // 削除用にIDをセット
            div.innerHTML = `
                <div class="log-entry-content">
                    <p class="log-date">${dateStr}</p>
                    <p class="log-duration">${t('bed')}: ${formatDuration(log.durationMs)}</p>
                    ${stats}
                    <p class="log-bgm">🎵 ${escapeHTML(bgmName)}</p>
                    ${log.quality ? `<p class="log-quality">${t('qual')}: ${'★'.repeat(log.quality)}</p>` : ''}
                    ${log.memo ? `<p class="log-memo">${escapeHTML(log.memo)}</p>` : ''}
                </div>
                <button class="log-delete-btn">&times;</button>
            `;
            logListEl.appendChild(div);
        });
    }

    // --- analysis.js 修正ブロック ---

    // 削除ボタン用のグローバル関数 (翻訳版)
    window.deleteLog = (id) => {
        // ★修正: 翻訳辞書 (t()関数) を使用
        if(confirm(t('msg_del_log'))) { 
            allSleepLogs = allSleepLogs.filter(l => l.id !== id); 
            saveLogHistory(); 
            renderLogHistory(); 
            renderCalendar(); 
            renderSleepCharts(); 
        }
    };

    /**
     * 睡眠ログをLocalStorageに保存する
     */
    function saveLogHistory() {
        try {
            localStorage.setItem(LOG_HISTORY_KEY, JSON.stringify(allSleepLogs));
            console.log('Sleep logs saved.');
        } catch (e) {
            console.error("Logs save failed (Safe Mode?):", e);
        }
    }

    // (v9) HTMLエスケープ関数
    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, function(match) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[match];
        });
    }

    /**
     * (アイデアA 修正) 睡眠計測を開始する
     */
    function startSleepTracking() {
        requestWakeLock();
        sleepStartTime = new Date().getTime();
        
        // エラーハンドリング: ローカルストレージが無効な場合でも処理を止めない
        try {
            localStorage.setItem('sleepStartTime', sleepStartTime);
        } catch (e) {
            console.warn("Storage access failed:", e);
        }
        
        // (v15) BGM情報を currentLogData に保存
        currentLogData = {
            startTime: sleepStartTime,
            bgm: localStorage.getItem('currentBgmTitle') || 'BGM不明'
        };

        // UIを「計測中」に切り替え
        sleepStartView.classList.remove('active');
        sleepTrackingView.classList.add('active');

        // 計測タイマーを開始 (二重起動防止のため一旦クリア)
        if (sleepTimerInterval) clearInterval(sleepTimerInterval);
        updateSleepTimer(); // すぐに表示更新
        sleepTimerInterval = setInterval(updateSleepTimer, 1000);
        
        // (アイデアA) 自動入眠検知を開始
        startMotionDetection();

        console.log("Sleep tracking started at", new Date(sleepStartTime));
    }

    /**
     * (アイデアA, B 修正) 睡眠計測を停止する (翻訳版修正: 完了メッセージ対応)
     */
    function stopSleepTracking() {
        const endTime = new Date().getTime();

        if (wakeLock !== null) {
            wakeLock.release()
                .then(() => {
                    wakeLock = null;
                    console.log('Screen Wake Lock released');
                });
        }
        
        // (アイデアA) 入眠検知を停止
        stopMotionDetection();

        // (v5) 復帰処理で sleepStartTime が null の場合
        if (!sleepStartTime) {
            console.warn("Sleep start time not found. Cannot save log.");
            resetSleepTrackingUI(); 
            return;
        }

        const durationMs = endTime - sleepStartTime;
        const durationStr = formatDuration(durationMs);

        // UIを「計測開始」に戻す
        resetSleepTrackingUI();
        
        // (v5) 5分 (300,000 ms) 未満の睡眠は記録しない
        if (durationMs < 300000) {
            // ★修正: 翻訳テキストを使用
            sleepDurationDisplay.innerHTML = `
                <p>${t('lbl_this_sleep')}: ${durationStr}</p>
                <p>${t('msg_sleep_short')}</p>
            `;
            console.log("Sleep duration too short. Log discarded.");
            return;
        }
        
        // --- ログ保存処理 ---
        // ★修正: 翻訳テキストを使用
        sleepDurationDisplay.innerHTML = `
            <p>${t('lbl_this_sleep')}: ${durationStr}</p>
            <p>${t('msg_log_saved')}</p>
        `;

        // (v15) ログデータを currentLogData にマージ
        currentLogData.id = `log_${sleepStartTime}`;
        currentLogData.durationMs = durationMs;
        currentLogData.endTime = endTime;
        
        // (アイデアA+B) 検知した入眠時刻をログデータに追加
        currentLogData.fallAsleepTime = fallAsleepTimeDetected;
        currentLogData.wakeUpCount = wakeUpCount; // (v17) 中途覚醒回数
        
        // (v9 / v15) ログを直接保存せず、メモモーダルを表示する
        showMemoModal();
    }
    
    /**
     * (v9) メモ入力モーダルを表示 (v28.1 修正: 翻訳対応)
     */
    function showMemoModal() {
        // (v15) 星評価をリセット
        starRatingInput.dataset.rating = "0";
        stars.forEach(s => s.classList.remove('selected'));
        // メモをリセット
        memoTextarea.value = '';

        // ★追加: 各テキスト要素を翻訳辞書で更新
        const modal = document.getElementById('memo-modal');
        if (modal) {
            const title = modal.querySelector('h2');
            if(title) title.textContent = t('memo_title');

            const paragraphs = modal.querySelectorAll('p');
            if(paragraphs.length >= 2) {
                paragraphs[0].textContent = t('memo_qual_desc');
                paragraphs[1].textContent = t('memo_desc');
            }

            const area = modal.querySelector('textarea');
            if(area) area.placeholder = t('memo_ph');

            if(memoSkipButton) memoSkipButton.textContent = t('btn_skip');
            if(memoSaveButton) memoSaveButton.textContent = t('btn_save_finish');
        }

        showModal('memo-modal');
    }

    /**
     * (v15 / アイデアA,B,C,E,D 修正) メモと評価を保存し、ログを確定する
     */
    function saveLogEntry(memo, quality) {
        currentLogData.memo = memo || '';
        currentLogData.quality = quality;

        // --- 計算ロジック (v17更新) ---
        const timeInBedMs = currentLogData.durationMs;
        let sleepLatencyMs = null;
        let actualSleepTimeMs = null;
        let sleepEfficiency = null;

        // 入眠が検知されている場合
        if (currentLogData.fallAsleepTime) {
            // 1. 入眠潜時
            sleepLatencyMs = currentLogData.fallAsleepTime - currentLogData.startTime;
            if (sleepLatencyMs < 0) sleepLatencyMs = 0;

            // 2. 中途覚醒時間の推定 (WASO)
            // 1回の中途覚醒につき5分と仮定して計算（あくまで目安）
            const estimatedWasoMs = (currentLogData.wakeUpCount || 0) * 5 * 60 * 1000;

            // 3. 実睡眠時間 = (起きる - 入眠) - WASO推定
            const rawSleepTimeMs = currentLogData.endTime - currentLogData.fallAsleepTime;
            actualSleepTimeMs = rawSleepTimeMs - estimatedWasoMs;
            if (actualSleepTimeMs < 0) actualSleepTimeMs = 0;

            // 4. 睡眠効率 = (実睡眠 / ベッド時間) * 100
            if (timeInBedMs > 0) {
                sleepEfficiency = Math.round((actualSleepTimeMs / timeInBedMs) * 100);
            }
        }
        
        currentLogData.sleepLatencyMs = sleepLatencyMs;
        currentLogData.actualSleepTimeMs = actualSleepTimeMs;
        currentLogData.sleepEfficiency = sleepEfficiency;

        allSleepLogs.push(currentLogData);
        saveLogHistory();
        
        renderLogHistory();
        renderCalendar();
        renderSleepCharts();

        currentLogData = {};
        console.log("Sleep log saved with v17 logic.");
    }


    /**
     * (アイデアA 修正) 睡眠計測UIをリセットする
     */
    function resetSleepTrackingUI() {
        if (sleepTimerInterval) {
            clearInterval(sleepTimerInterval);
            sleepTimerInterval = null;
        }
        sleepStartTime = null;
        localStorage.removeItem('sleepStartTime');
        
        // (アイデアA) 念のため入眠検知も停止
        stopMotionDetection();
        
        sleepStartView.classList.add('active');
        sleepTrackingView.classList.remove('active');
        
        // ★修正: 翻訳辞書の単位を使用して「0」を表示
        sleepTimerDisplay.textContent = `0${t('time_h')} 0${t('time_m')} 0${t('time_s')}`;
    }
    /**
     * 睡眠計測中のタイマーを更新する (修正版)
     */
    function updateSleepTimer() {
        if (!sleepStartTime) return;

        const now = new Date().getTime();
        const diff = now - sleepStartTime;

        // ミリ秒を経過時間に変換
        const totalSeconds = Math.floor(diff / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        // 翻訳キー time_h, time_m, time_s を使用して表示
        // 例: "1時間 30分 15秒"
        sleepTimerDisplay.textContent = `${hours}${t('time_h')} ${minutes}${t('time_m')} ${seconds}${t('time_s')}`;
    }

    /**
     * (v5 / アイデアA 修正) ページ読み込み時に、計測中だったか復帰チェック
     */
    function checkSleepTrackingRecovery() {
        const storedStartTime = localStorage.getItem('sleepStartTime');
        if (storedStartTime) {
            sleepStartTime = parseInt(storedStartTime, 10);
            
            // (v15) 復帰時はBGM不明
            // (アイデアA) 復帰時は入眠検知不可
            currentLogData = {
                startTime: sleepStartTime,
                bgm: 'BGM不明 (アプリ再起動)',
                fallAsleepTime: null // (アイデアA) 復帰時は検知できない
            };
            
            // UIを「計測中」にする
            sleepStartView.classList.remove('active');
            sleepTrackingView.classList.add('active');
            
            // 計測タイマーを開始
            sleepTimerInterval = setInterval(updateSleepTimer, 1000);
            updateSleepTimer();
            console.log("Recovered sleep tracking session.");
        }
    }
    
    // --- 10. 睡眠ログUIイベント ---

    // 「寝る」ボタン
    startSleepButton.addEventListener('click', startSleepTracking);
    // 「起きる」ボタン
    endSleepButton.addEventListener('click', stopSleepTracking);
    
    // 「全ログをリセット」ボタン (翻訳版)
    deleteAllLogsButton.addEventListener('click', () => {
        // ★修正
        if (confirm(t('msg_reset_logs'))) {
            allSleepLogs = [];
            saveLogHistory();
            renderLogHistory();
            renderCalendar();
            renderSleepCharts();
            sleepDurationDisplay.innerHTML = `<p>${t('msg_logs_reset')}</p>`; // ★修正
        }
    });

    // ログリスト（個別削除: 翻訳版）
    logListEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('log-delete-btn')) {
            const entry = e.target.closest('.log-entry');
            const logId = entry.dataset.id;
            
            // ★修正
            if (confirm(t('msg_del_log'))) {
                allSleepLogs = allSleepLogs.filter(log => log.id !== logId);
                saveLogHistory();
                renderLogHistory();
                renderCalendar();
                renderSleepCharts();
            }
        }
    });

    // --- 11. 睡眠メモモーダル イベント (v9 / v15) ---
    
    // (v15) 星評価クリック
    starRatingInput.addEventListener('click', (e) => {
        const targetStar = e.target.closest('.star');
        if (!targetStar) return;

        const rating = parseInt(targetStar.dataset.value, 10);
        starRatingInput.dataset.rating = rating;
        
        stars.forEach((star, index) => {
            star.classList.toggle('selected', index < rating);
        });
    });

    // 「保存して終了」ボタン
    memoSaveButton.addEventListener('click', () => {
        const memo = memoTextarea.value;
        const quality = parseInt(starRatingInput.dataset.rating, 10) || 0; // (v15)
        saveLogEntry(memo, quality);
        hideModal('memo-modal');
    });

    // 「スキップ」ボタン
    memoSkipButton.addEventListener('click', () => {
        saveLogEntry('', 0); // メモなし、評価0で保存 (v15)
        hideModal('memo-modal');
    });
    
    // --- 12. カレンダー機能 (v16) ---

    /**
     * カレンダーを指定月で描画する (修正版: 安全策追加・構造修復)
     */
    function renderCalendar() {
        // 要素が存在しない場合は処理を中断
        if (!calendarGridBody || !calendarMonthYear) return;

        calendarGridBody.innerHTML = ''; // グリッドをクリア
        
        // 現在の日付情報
        const year = currentCalendarDate.getFullYear();
        const month = currentCalendarDate.getMonth(); // 0-11
        
        // --- 1. ヘッダー更新 ---
        try {
            const fmtYM = (typeof t === 'function' ? t('cal_fmt_ym') : null) || "{y}年 {m}月";
            calendarMonthYear.textContent = fmtYM.replace('{y}', year).replace('{m}', month + 1);

            const dayHeaders = document.querySelectorAll('.calendar-grid-header div');
            const dayNames = (typeof t === 'function') ? t('days') : null;
            if (dayHeaders.length === 7 && Array.isArray(dayNames) && dayNames.length === 7) {
                dayHeaders.forEach((div, i) => div.textContent = dayNames[i]);
            }
        } catch (e) {
            calendarMonthYear.textContent = `${year}/${month + 1}`;
        }
        
        // --- 2. ログデータの集計 ---
        const logsByDate = {};
        const safeLogs = Array.isArray(allSleepLogs) ? allSleepLogs : [];
        
        safeLogs.filter(log => log && log.startTime).forEach(log => {
            const d = new Date(log.startTime);
            const dateKey = d.toLocaleDateString('ja-JP');
            if (!logsByDate[dateKey]) {
                logsByDate[dateKey] = { totalMs: 0, count: 0, logs: [] };
            }
            logsByDate[dateKey].totalMs += log.durationMs;
            logsByDate[dateKey].count++;
            logsByDate[dateKey].logs.push(log);
        });

        // --- 3. カレンダー日付セルの生成 ---
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDayOfWeek = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        const todayKey = new Date().toLocaleDateString('ja-JP');
        const fmtFull = (typeof t === 'function' ? t('cal_fmt_full') : null) || "{y}年 {m}月 {d}日";

        // A. 前月分の空白セル
        for (let i = 0; i < startDayOfWeek; i++) {
            const cell = document.createElement('div');
            cell.className = 'calendar-day-cell other-month';
            calendarGridBody.appendChild(cell);
        }

        // B. 当月の日付セル
        for (let day = 1; day <= daysInMonth; day++) {
            const cell = document.createElement('div');
            cell.className = 'calendar-day-cell';
            
            const cellDate = new Date(year, month, day);
            const dateKey = cellDate.toLocaleDateString('ja-JP');

            const dayNumber = document.createElement('span');
            dayNumber.className = 'day-number';
            dayNumber.textContent = day;
            cell.appendChild(dayNumber);
            
            if (dateKey === todayKey) cell.classList.add('today');
            
            const dayData = logsByDate[dateKey];
            if (dayData && dayData.totalMs > 0) {
                cell.classList.add('clickable');
                cell.setAttribute('data-datekey', dateKey);
                
                const dateStr = fmtFull.replace('{y}', year).replace('{m}', month + 1).replace('{d}', day);
                cell.setAttribute('data-datestr', dateStr);
                
                const hours = (dayData.totalMs / 3600000).toFixed(1);
                const durationDisplay = document.createElement('span');
                durationDisplay.className = 'log-duration-display';
                durationDisplay.textContent = `${hours}h`;
                cell.appendChild(durationDisplay);
            }
            calendarGridBody.appendChild(cell);
        }
        
        // C. 翌月分の空白セル
        const totalCells = startDayOfWeek + daysInMonth;
        const remainingCells = (totalCells % 7 === 0) ? 0 : 7 - (totalCells % 7);
        for (let i = 0; i < remainingCells; i++) {
            const cell = document.createElement('div');
            cell.className = 'calendar-day-cell other-month';
            calendarGridBody.appendChild(cell);
        }
    }
    
    // カレンダー「前月」ボタン
    calendarPrevMonthBtn.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar();
    });

    // カレンダー「次月」ボタン
    calendarNextMonthBtn.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar();
    });

    // カレンダーの日付セルクリック (v16)
    calendarGridBody.addEventListener('click', (e) => {
        const cell = e.target.closest('.calendar-day-cell.clickable');
        if (!cell) return;
        
        const dateKey = cell.dataset.datekey;
        const dateStr = cell.dataset.datestr;
        
        showCalendarDetailModal(dateKey, dateStr);
    });

    /**
     * (v16修正: 多言語対応) カレンダー詳細モーダルを表示
     */
    function showCalendarDetailModal(dateKey, dateStr) {
        calendarDetailDate.textContent = dateStr;
        calendarDetailList.innerHTML = '';
        
        // ★追加: 閉じるボタンのテキストを更新
        if(calendarDetailClose) calendarDetailClose.textContent = t('btn_close');

        const validLogs = allSleepLogs.filter(log => log && log.startTime);
        const logsForDay = validLogs.filter(log => new Date(log.startTime).toLocaleDateString('ja-JP') === dateKey).sort((a, b) => a.startTime - b.startTime);

        if (logsForDay.length === 0) calendarDetailList.innerHTML = '<p>No Data</p>';
        else {
            logsForDay.forEach(log => {
                const entry = document.createElement('div');
                entry.className = 'calendar-detail-entry';
                const startTimeStr = formatTime(new Date(log.startTime));
                const endTimeStr = formatTime(new Date(log.endTime));
                const timeInBedStr = formatDuration(log.durationMs);
                
                // ★修正: 「質」を翻訳
                const qualityStr = log.quality ? `<p class="log-quality">${t('qual')}: ${'★'.repeat(log.quality)}</p>` : '';

                let statsStr = '';
                // ★修正: 各ラベルを t() で翻訳
                if (log.sleepEfficiency != null) statsStr += `<p class="log-stat efficiency">${t('eff')}: <strong>${log.sleepEfficiency}%</strong></p>`;
                if (log.sleepLatencyMs != null) statsStr += `<p class="log-stat latency">${t('latency')}: ${formatDuration(log.sleepLatencyMs)}</p>`;
                if (log.actualSleepTimeMs != null) statsStr += `<p class="log-stat actual-sleep">${t('actual')}: ${formatDuration(log.actualSleepTimeMs)}</p>`;
                
                if (log.fallAsleepTime) {
                    const count = log.wakeUpCount || 0;
                    let wakeClass = 'log-stat';
                    let wakeIcon = '';
                    if (count >= 2) {
                        wakeClass += ' awake-count';
                        wakeIcon = '⚠️ ';
                    }
                    // ★修正: 「中途覚醒」「回」を翻訳
                    statsStr += `<p class="${wakeClass}">${t('wake')}: <strong>${wakeIcon}${count}${t('count_suffix')}</strong></p>`;
                }

                // ★修正: BGM名と特殊状態("不明" "再起動")の翻訳
                let displayBgm = escapeHTML(log.bgm || t('unknown_bgm'));
                if (displayBgm.includes('アプリ再起動')) {
                    displayBgm = displayBgm.replace('アプリ再起動', t('app_restart'));
                } else if (displayBgm.includes('BGM不明')) {
                    displayBgm = displayBgm.replace('BGM不明', t('unknown_bgm'));
                }
                displayBgm = tBgm(displayBgm); // 曲名の翻訳

                // ★修正: 「ベッド」を翻訳
                entry.innerHTML = `
                    <p class="log-time">${startTimeStr} 〜 ${endTimeStr} (${t('bed')}: ${timeInBedStr})</p>
                    ${statsStr}
                    <p>BGM: ${displayBgm}</p>
                    ${qualityStr}
                `;
                calendarDetailList.appendChild(entry);
            });
        }
        showModal('calendar-detail-modal');
    }

    // カレンダー詳細モーダル「閉じる」
    calendarDetailClose.addEventListener('click', () => {
        hideModal('calendar-detail-modal');
    });
    
    // --- (v18) 月間レポート機能 ---

    calendarReportBtn.addEventListener('click', () => {
        generateMonthlyReport();
    });
    
    reportCloseBtn.addEventListener('click', () => {
        hideModal('report-modal');
    });

    // --- (v18修正) 月間レポート機能: 翻訳適用版 ---
    function generateMonthlyReport() {
        const year = currentCalendarDate.getFullYear();
        const month = currentCalendarDate.getMonth();
        
        // 今月のログのみ抽出
        const validLogs = allSleepLogs.filter(log => log && log.startTime);
        const monthlyLogs = validLogs.filter(log => {
            const d = new Date(log.startTime);
            return d.getFullYear() === year && d.getMonth() === month;
        });

        // ★修正: タイトルを翻訳フォーマットで生成
        // 例: "{y}年 {m}月" + " " + "のまとめ"
        const fmtYM = t('cal_fmt_ym') || "{y}年 {m}月";
        const datePart = fmtYM.replace('{y}', year).replace('{m}', month + 1);
        reportTitle.textContent = `${datePart} ${t('report_suffix')}`;

        // ★追加: 閉じるボタンの翻訳
        reportCloseBtn.textContent = t('btn_close');

        // ★追加: ラベルの動的翻訳 (DOM要素を直接書き換え)
        const labels = document.querySelectorAll('.report-label');
        if(labels.length >= 5) {
            labels[0].textContent = t('lbl_avg_time');
            labels[1].textContent = t('lbl_avg_eff');
            labels[2].textContent = t('lbl_avg_qual');
            labels[3].textContent = `${t('lbl_best_bgm')} 🎵`;
            labels[4].textContent = `${t('lbl_best_day')} 📅`;
        }

        if (monthlyLogs.length === 0) {
            // データなし時の表示は既存のUIのままでも良いが、数値クリアだけしておく
            reportAvgTime.textContent = '-';
            reportAvgEfficiency.textContent = '-';
            reportAvgQuality.textContent = '-';
            reportBestBgm.textContent = '-';
            reportBestDay.textContent = '-';
            showModal('report-modal');
            return;
        }

        // 1. 平均睡眠時間 & 効率 & 質
        let totalMs = 0;
        let totalEff = 0;
        let effCount = 0;
        let totalQual = 0;
        let qualCount = 0;
        
        // ベスト算出用
        const bgmStats = {};
        const dayStats = {}; // 曜日ごとの { totalQual, count }

        monthlyLogs.forEach(log => {
            // 時間
            const duration = log.actualSleepTimeMs ?? log.durationMs;
            totalMs += duration;
            
            // 効率
            if (log.sleepEfficiency != null) {
                totalEff += log.sleepEfficiency;
                effCount++;
            }
            
            // 質
            if (log.quality && log.quality > 0) {
                totalQual += log.quality;
                qualCount++;
                
                // BGM統計
                let bgm = log.bgm || t('unknown_bgm');
                // 特殊なBGM名のクリーニング
                if (bgm.includes('アプリ再起動')) bgm = t('app_restart');
                else if (bgm.includes('BGM不明')) bgm = t('unknown_bgm');
                
                if (!bgmStats[bgm]) bgmStats[bgm] = { sum: 0, count: 0 };
                bgmStats[bgm].sum += log.quality;
                bgmStats[bgm].count++;
                
                // 曜日統計
                const day = new Date(log.startTime).getDay();
                if (!dayStats[day]) dayStats[day] = { sum: 0, count: 0 };
                dayStats[day].sum += log.quality;
                dayStats[day].count++;
            }
        });

        // 平均計算
        const avgHours = (monthlyLogs.length > 0) ? (totalMs / monthlyLogs.length / 3600000).toFixed(1) : 0;
        const avgEff = (effCount > 0) ? Math.round(totalEff / effCount) : '-';
        const avgQual = (qualCount > 0) ? (totalQual / qualCount).toFixed(1) : '-';

        // ベストBGM (平均評価が高い順)
        let bestBgmName = '-';
        let maxBgmScore = -1;
        Object.keys(bgmStats).forEach(bgm => {
            const score = bgmStats[bgm].sum / bgmStats[bgm].count;
            if (score > maxBgmScore) {
                maxBgmScore = score;
                bestBgmName = bgm;
            }
        });
        
        // ベスト曜日 (平均評価が高い順)
        let bestDayIndex = -1;
        let maxDayScore = -1;
        Object.keys(dayStats).forEach(day => {
            const score = dayStats[day].sum / dayStats[day].count;
            if (score > maxDayScore) {
                maxDayScore = score;
                bestDayIndex = parseInt(day, 10);
            }
        });

        // ★修正: BGM名と曜日名の翻訳適用
        const displayBestBgm = (bestBgmName !== '-') ? tBgm(bestBgmName) : '-';
        const displayBestDay = (bestDayIndex !== -1 && t('days_full')) ? t('days_full')[bestDayIndex] : '-';

        // UI反映
        reportAvgTime.textContent = `${avgHours}h`;
        reportAvgEfficiency.textContent = (avgEff !== '-') ? `${avgEff}%` : '-';
        reportAvgQuality.innerHTML = (avgQual !== '-') ? `${avgQual} <span style="color:#FFD700;">★</span>` : '-';
        reportBestBgm.textContent = displayBestBgm;
        reportBestDay.textContent = displayBestDay;

        showModal('report-modal');
    }

    
    // --- 13. (v17) 自動入眠・中途覚醒検知ロジック ---

    function startMotionDetection() {
        // ... (変数リセット) ...
        const trackingMsg = sleepTrackingView.querySelector('.tracking-message');
        trackingMsg.innerHTML = t('status_tracking'); // ★修正

        if ('DeviceMotionEvent' in window) {
            // ...
        } else {
            trackingMsg.innerHTML = t('status_sleep'); // ★修正
        }
    }

    function stopMotionDetection() {
        // ... (解除処理) ...
        const trackingMsg = sleepTrackingView.querySelector('.tracking-message');
        trackingMsg.innerHTML = t('status_tracking'); // ★修正 (待機状態に戻す)
    }

    function handleMotion(event) {
        const accel = event.acceleration;
        if (accel && accel.x != null) {
            const magnitude = Math.sqrt(accel.x*accel.x + accel.y*accel.y + accel.z*accel.z);
            motionHistory.push({ time: new Date().getTime(), magnitude: magnitude });
        }
        // 直近15分(入眠判定用) + α のデータがあれば十分
        const cutoff = new Date().getTime() - STABLE_DURATION_MS;
        motionHistory = motionHistory.filter(m => m.time > cutoff);
    }

    /**
     * (翻訳版) 自動入眠・中途覚醒判定ロジック
     */
    function checkSleepOrWake() {
        const now = new Date().getTime();
        const trackingMsg = sleepTrackingView.querySelector('.tracking-message');

        // A. まだ入眠していない場合 -> 「入眠」をチェック
        if (!fallAsleepTimeDetected) {
            const checkStartTime = now - STABLE_DURATION_MS;
            if (sleepStartTime > checkStartTime) return; 

            const recentMotions = motionHistory.filter(m => m.time > checkStartTime);
            const significantMovements = recentMotions.filter(m => m.magnitude > MOTION_THRESHOLD_SLEEP).length;

            if (significantMovements < 5) {
                fallAsleepTimeDetected = checkStartTime;
                console.log("Fall asleep detected at:", new Date(fallAsleepTimeDetected));
                // ★修正: 翻訳メッセージを使用
                trackingMsg.innerHTML = t('status_detected'); 
            }
        } 
        // B. すでに入眠している場合 -> 「中途覚醒」をチェック
        else {
            const checkIntervalStart = now - 5000;
            const recentMotions = motionHistory.filter(m => m.time > checkIntervalStart);
            const awakeMovements = recentMotions.filter(m => m.magnitude > MOTION_THRESHOLD_WAKE).length;

            if (awakeMovements > 0) {
                if (now - lastWakeUpTime > WAKE_COOLDOWN_MS) {
                    wakeUpCount++;
                    lastWakeUpTime = now;
                    console.log(`Wake up detected! Count: ${wakeUpCount}`);
                    
                    // ★修正: 翻訳メッセージ (回数を埋め込む)
                    let msg = t('msg_wake_detect_fmt') || "Wake up detected ({n})";
                    msg = msg.replace('{n}', wakeUpCount);
                    trackingMsg.innerHTML = msg;
                    
                    setTimeout(() => {
                        // ★修正: 入眠監視継続メッセージも翻訳
                        if(fallAsleepTimeDetected) trackingMsg.innerHTML = t('msg_sleep_monitor');
                    }, 5000);
                }
            }
        }
    }

    
    // --- 14. (★グラフ★) グラフ描画ロジック (修正) ---

    /**
     * ログが更新されたときに、すべてのグラフを再描画する
     */
    function renderSleepCharts() {
        // 既存のグラフがあれば破棄する
        if (sleepTrendsChart) {
            sleepTrendsChart.destroy();
            sleepTrendsChart = null;
        }
        if (weeklyAverageChart) {
            weeklyAverageChart.destroy();
            weeklyAverageChart = null;
        }
        
        // (★) グラフ描画に必要なデータ (startTime, durationMs) を持たないログを除外
        const validLogs = allSleepLogs.filter(log => 
            log && 
            log.startTime != null && // startTime は必須
            log.durationMs != null    // durationMs は必須 (ベッド時間)
        );

        // ログが1件未満の場合はグラフを描画しない
        const analyticsContainer = document.getElementById('analytics-container');
        if (!validLogs || validLogs.length < 1) { 
            analyticsContainer.style.display = 'none';
            return;
        }
        analyticsContainer.style.display = 'block';


        // グラフの共通設定 (ダークモード)
        Chart.defaults.color = '#ccc';
        Chart.defaults.borderColor = '#444';

        // 1. 睡眠の推移 (時間と質) - 折れ線グラフ
        renderTrendsChart(validLogs);
        
        // 2. 曜日ごとの平均睡眠時間 - 棒グラフ
        renderWeeklyAverageChart(validLogs);
        
        // 3. (★新規★) BGMランキング
        renderBgmRanking(validLogs);
    }
/**
     * 睡眠の推移 (時間と質) グラフを描画 (翻訳版)
     */
    function renderTrendsChart(validLogs) {
        // データを準備 (新しい順 -> 古い順 にソートし、最新14件を取得)
        const sortedLogs = [...validLogs].sort((a, b) => b.startTime - a.startTime);
        const recentLogs = sortedLogs.slice(0, 14).reverse(); 

        const labels = recentLogs.map(log => {
            const date = new Date(log.startTime);
            if (isNaN(date.getDate())) return "N/A";
            return `${date.getMonth() + 1}/${date.getDate()}`;
        });
        
        const sleepHoursData = recentLogs.map(log => msToHours(log.actualSleepTimeMs) ?? msToHours(log.durationMs));
        const qualityData = recentLogs.map(log => (log.quality != null && log.quality > 0) ? log.quality : null);

        sleepTrendsChart = new Chart(trendsChartCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    { 
                        type: 'line', 
                        label: t('chart_t'), // 凡例
                        data: sleepHoursData, 
                        borderColor: '#1DB954', 
                        backgroundColor: '#1DB954', 
                        yAxisID: 'yTime', 
                        tension: 0.1 
                    },
                    { 
                        type: 'line', 
                        label: t('chart_q'), // 凡例
                        data: qualityData, 
                        borderColor: '#FFD700', 
                        backgroundColor: '#FFD700', 
                        yAxisID: 'yQuality', 
                        tension: 0.1, 
                        spanGaps: true 
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { left: 10, right: 10, top: 10, bottom: 30 } },
                scales: {
                    x: { grid: { color: '#333' } },
                    yTime: { 
                        type: 'linear', position: 'left', min: 0, max: 13,
                        // ★修正: 軸ラベルを翻訳
                        title: { display: true, text: t('axis_time') },
                        grid: { color: '#333' }
                    },
                    yQuality: { 
                        type: 'linear', position: 'right', min: 0, max: 6,
                        // ★修正: 軸ラベルを翻訳
                        title: { display: true, text: t('axis_qual') },
                        grid: { display: false }
                    }
                }
            }
        });
    }
    
    /**
     * 曜日ごとの平均睡眠時間グラフを描画 (翻訳版)
     */
    function renderWeeklyAverageChart(validLogs) {
        const weeklyData = [
            { totalMs: 0, count: 0 }, // 0: 日
            { totalMs: 0, count: 0 }, // 1: 月
            { totalMs: 0, count: 0 }, // 2: 火
            { totalMs: 0, count: 0 }, // 3: 水
            { totalMs: 0, count: 0 }, // 4: 木
            { totalMs: 0, count: 0 }, // 5: 金
            { totalMs: 0, count: 0 }  // 6: 土
        ];
        
        validLogs.forEach(log => {
            const durationMs = log.actualSleepTimeMs ?? log.durationMs;
            if (durationMs != null && durationMs > 0) {
                const dayOfWeek = new Date(log.startTime).getDay(); 
                weeklyData[dayOfWeek].totalMs += durationMs;
                weeklyData[dayOfWeek].count++;
            }
        });
        
        const averageHours = weeklyData.map(day => {
            if (day.count === 0) return 0;
            return msToHours(day.totalMs / day.count);
        });

        weeklyAverageChart = new Chart(weeklyChartCanvas, {
            type: 'bar',
            data: {
                labels: t('days'), // ★修正: ['日', '月'...] を翻訳辞書から取得
                datasets: [{
                    label: t('chart_t'),
                    data: averageHours,
                    backgroundColor: 'rgba(29, 185, 84, 0.7)', 
                    borderColor: '#1DB954',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false, 
                layout: { padding: { left: 10, right: 10 } },
                indexAxis: 'x', 
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 12,
                        // ★修正: 軸ラベルを翻訳
                        title: { display: true, text: t('axis_time') }
                    }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    /**
     * (★新規★) BGMランキングを描画 (翻訳版: 特殊文字対応)
     */
    function renderBgmRanking(validLogs) {
        // 質 (quality > 0) の評価があるログのみを対象
        const qualityLogs = validLogs.filter(log => log.quality != null && log.quality > 0 && log.bgm && log.bgm !== 'BGM不明');
        
        if (qualityLogs.length < 1) {
            bgmRankingContainer.style.display = 'none';
            return;
        }

        // BGMごとに質を集計
        const bgmStats = {};
        qualityLogs.forEach(log => {
            // ★修正: ログ保存時の日本語文字列を、現在の言語に変換するための正規化
            let bgmName = log.bgm;
            
            // "BGM不明 (アプリ再起動)" などの複合文字列を分解して翻訳
            if (bgmName.includes('アプリ再起動')) {
                bgmName = `${t('unknown_bgm')} (${t('app_restart')})`;
            } else if (bgmName === 'BGM不明' || bgmName.includes('BGM不明')) {
                bgmName = t('unknown_bgm');
            } else {
                // 通常のBGM名は tBgm で翻訳
                bgmName = tBgm(bgmName);
            }

            if (!bgmStats[bgmName]) {
                bgmStats[bgmName] = { totalQuality: 0, count: 0 };
            }
            bgmStats[bgmName].totalQuality += log.quality;
            bgmStats[bgmName].count++;
        });

        // 平均を計算し、配列に変換
        const bgmArray = Object.keys(bgmStats).map(bgmTitle => {
            const stats = bgmStats[bgmTitle];
            return {
                title: bgmTitle,
                averageQuality: (stats.totalQuality / stats.count),
                count: stats.count
            };
        });

        // 平均評価でソート (降順)
        bgmArray.sort((a, b) => b.averageQuality - a.averageQuality);

        // トップ3を取得
        const topBgm = bgmArray.slice(0, 3);

        if (topBgm.length === 0) {
            bgmRankingContainer.style.display = 'none';
            return;
        }

        // HTMLを描画
        bgmRankingContainer.style.display = 'block';
        bgmRankingList.innerHTML = '';
        bgmRankingList.style.counterReset = 'ranking-counter';

        topBgm.forEach(bgm => {
            const li = document.createElement('li');
            const avgQuality = bgm.averageQuality.toFixed(1);
            
            li.innerHTML = `
                <span class="bgm-rank-title">${escapeHTML(bgm.title)}</span>
                <span class="bgm-rank-quality">(${avgQuality} ★)</span>
            `;
            bgmRankingList.appendChild(li);
        });
    }

    // --- 15. 初期化処理 ---
    
    function initialize() {
        // 1. アラーム読み込みと描画
        loadAlarms();
        renderAlarmList();
        
        // 2. アラームチェック開始
        startAlarmCheckInterval();
        
        // 3. 睡眠ログ読み込みと描画
        loadLogHistory();
        renderLogHistory();
        
        // 4. (v5) 睡眠計測中の復帰処理
        checkSleepTrackingRecovery();
        
        // 5. (v16) カレンダーの初期描画
        renderCalendar();
        
        // 6. (★) グラフの初期描画
        renderSleepCharts();

        console.log("Analysis module initialized.");
    }
    
    // 初期化実行
    initialize();
});