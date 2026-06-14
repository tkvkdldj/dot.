//100일 글쓰기
const { promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");
const dayjs = require("dayjs");

//100일 글쓰기 진입 api
exports.enterHundredMission = async (req, res) => {
  const userId = Number(req.query.userId);

  //현재 유저 사이클 확인
  const [rows] = await promisePool.query(
    `
    SELECT
      mh_id,
      mh_current_day,
      mh_last_written_date,
      (mh_last_written_date = CURDATE()) AS writtenToday
    FROM mission_hundred
    WHERE mh_u_id = ?
    `,
    [userId]
  );

  let mhId, dayNo, canWriteToday;

  if (rows.length === 0) {
    const [ins] = await promisePool.query(
      `
      INSERT INTO mission_hundred (mh_u_id, mh_cycle_start, mh_current_day)
      VALUES (?, CURDATE(), 1)
      `,
      [userId]
    );

    mhId = ins.insertId;
    dayNo = 1;
    canWriteToday = true;

  } else {

    const m = rows[0];
    mhId = m.mh_id;

    if (m.writtenToday) {
      dayNo = m.mh_current_day - 1;
      canWriteToday = false;
    } else {
      dayNo = m.mh_current_day;
      canWriteToday = true;
    }
  }

  const [promptRows] = await promisePool.query(
    `
    SELECT mhp_title, mhp_desc
    FROM mission_hundred_prompt
    WHERE mhp_day_no = ?
    `,
    [dayNo]
  );

  res.json({
    mhId,
    dayNo,
    canWriteToday,
    prompt: promptRows[0] || null,
  });

  if (rows.length > 0) {
    const m = rows[0];
    const now = new Date();
    const kstDate = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    console.log({
      userId,
      mh_current_day: m.mh_current_day,
      lastWritten: m.mh_last_written_date,
      writtenToday: m.writtenToday,
      serverDate: kstDate.toISOString().slice(0, 10)
    });
  } else {
    console.log({
      userId,
      mh_current_day: 1,
      lastWritten: null,
      writtenToday: false,
      serverDate: kstDate.toISOString().slice(0, 10),
      note: "first enter"
    });
  }
};


//100일 글쓰기 저장 api
exports.createHundredPost = async (req, res) => {
  const cleanBody = sanitizeInput(req.body);
  const {
    userId,
    dayNo,
    title,
    genre,
    content,       
    aiContent,     
    lastContent,   
    isPublic
  } = cleanBody;

  try {
    const [mhRows] = await promisePool.query(
      `SELECT mh_id FROM mission_hundred WHERE mh_u_id = ?`,
      [userId]
    );

    if (mhRows.length === 0) {
      return res.status(400).json({ message: "100일 미션이 시작되지 않았습니다." });
    }

    const mhId = mhRows[0].mh_id;

    const [hundredResult] = await promisePool.query(
      `
      INSERT INTO hundred_post (
        hp_u_id,
        hp_mh_id,
        hp_day_no,
        hp_jenre,
        hp_title,
        hp_content,
        hp_ai_content,
        hp_last_content,
        hp_points,
        hp_is_public
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 2, ?)
      `,
      [
        userId,
        mhId,
        dayNo,
        genre,
        title,
        content,
        aiContent,
        lastContent,
        isPublic ? 1 : 0
      ]
    );

    const [postResult] = await promisePool.query(
      `
      INSERT INTO mission_post (
        p_u_idx,
        p_type,
        p_jenre,
        p_title,
        p_content,
        p_ai_content,
        p_last_content,
        p_is_public
      )
      VALUES (?, '100일 글쓰기', ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        genre,
        title,
        content,
        aiContent,
        lastContent,
        isPublic ? 1 : 0
      ]
    );

    await promisePool.query(
      `
      UPDATE hundred_post
      SET hp_p_idx = ?
      WHERE hp_id = ?
      `,
      [postResult.insertId, hundredResult.insertId]
    );

    await promisePool.query(
      `
      UPDATE mission_hundred
      SET
        mh_current_day = mh_current_day + 1,
        mh_last_written_date = CURDATE()
      WHERE mh_u_id = ?
      `,
      [userId]
    );

    res.json({ success: true, earnedPoint: 2 });
  } catch (err) {
    // 중복 작성 방어
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "중복" });
    }

    console.error("createHundredPost error:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};

//캘린더 100일 글쓰기 조회
exports.getHundredStatus = async (req, res) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      return res.status(400).json({ message: "userId 필요" });
    }

    const [mhRows] = await promisePool.query(
      `
      SELECT mh_id, mh_cycle_start
      FROM mission_hundred
      WHERE mh_u_id = ?
      `,
      [userId]
    );

    if (mhRows.length === 0) {
      return res.json({ cycleStart: null, dates: [] });
    }

    const { mh_id, mh_cycle_start } = mhRows[0];

    const [postRows] = await promisePool.query(
      `
      SELECT hp_day_no, hp_is_makeup
      FROM hundred_post
      WHERE hp_mh_id = ?
      `,
      [mh_id]
    );

    const postMap = {};
    postRows.forEach(row => {
      postMap[row.hp_day_no] = row.hp_is_makeup ? "MAKEUP" : "WRITTEN";
    });


    const now = new Date();
    const today = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    today.setHours(0, 0, 0, 0);

    // cycle 시작일도 0시로 통일
    const startDate = new Date(mh_cycle_start);
    startDate.setHours(0, 0, 0, 0);

    const diffDays =
      Math.floor((today - startDate) / (1000 * 60 * 60 * 24)) + 1;


    const dates = [];

    for (let dayNo = 1; dayNo <= diffDays; dayNo++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + dayNo - 1);

      const dateStr = d.toISOString().slice(0, 10);
      console.log("date test : ", dateStr);

      dates.push({
        day_no: dayNo,
        date: dateStr,
        status: postMap[dayNo] || "ABSENT",
      });
    }

    res.json({
      cycleStart: mh_cycle_start,
      dates,
    });
  } catch (err) {
    console.error("getHundredStatus error:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};

//포인트 메꾸기
exports.makeupHundredPost = async (req, res) => {
  const { userId, dayNo, date } = req.body;
  const conn = await promisePool.getConnection();

  try {
    await conn.beginTransaction();

    const targetDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (targetDate >= today) {
      await conn.rollback();
      return res.status(400).json({
        message: "오늘 이후 날짜는 메꾸기할 수 없습니다."
      });
    }

    const [[mission]] = await conn.query(
      `SELECT mh_id FROM mission_hundred WHERE mh_u_id = ?`,
      [userId]
    );

    if (!mission) {
      throw new Error("미션 없음");
    }

    const mhId = mission.mh_id;

    const [[exists]] = await conn.query(
      `
      SELECT hp_id
      FROM hundred_post
      WHERE hp_mh_id = ? AND hp_day_no = ?
      `,
      [mhId, dayNo]
    );

    if (exists) {
      await conn.rollback();
      return res.status(400).json({ message: "이미 작성된 날짜입니다." });
    }

    const [[point]] = await conn.query(
      `SELECT ps_current FROM point_sum WHERE ps_u_id = ?`,
      [userId]
    );

    if (!point || point.ps_current < 10) {
      await conn.rollback();
      return res.status(400).json({ message: "포인트가 부족합니다." });
    }

    await conn.query(
      `
      INSERT INTO hundred_post (
        hp_u_id,
        hp_mh_id,
        hp_day_no,
        hp_title,
        hp_jenre,
        hp_content,
        hp_is_makeup,
        hp_points,
        hp_is_public
      )
      VALUES (?, ?, ?, ?, '메꾸기', '', 1, 0, 0)
      `,
      [
        userId,
        mhId,
        dayNo,
        `100일 글쓰기 ${dayNo}일차 (메꾸기)`
      ]
    );

    await conn.query(
      `
      INSERT INTO point_detail (
        pd_u_id,
        pd_type,
        pd_event,
        pd_point
      )
      VALUES (?, '사용', '100일 글쓰기 메꾸기', -10)
      `,
      [userId]
    );

    await conn.query(
      `
      UPDATE point_sum
      SET ps_current = ps_current - 10
      WHERE ps_u_id = ?
      `,
      [userId]
    );

    await conn.commit();
    res.json({ success: true, usedPoint: 10 });

  } catch (err) {
    await conn.rollback();
    console.error("makeupHundredPost error:", err);
    res.status(500).json({ message: "메꾸기 실패" });
  } finally {
    conn.release();
  }
};

//캘린더 디테일 정보
exports.getHundredDetail = async (req, res) => {
  const userId = Number(req.query.userId);
  const centerDateStr = req.query.date;

  if (!userId || !centerDateStr) {
    return res.status(400).json({ message: "userId, date 필요" });
  }

  try {
    const [[mission]] = await promisePool.query(
      `
      SELECT mh_id, mh_cycle_start
      FROM mission_hundred
      WHERE mh_u_id = ?
      `,
      [userId]
    );

    if (!mission) {
      return res.status(400).json({ message: "100일 미션 없음" });
    }

    const mhId = mission.mh_id;
    const cycleStart = dayjs(mission.mh_cycle_start);

    const center = dayjs(centerDateStr);
    const dateList = [];

    for (let i = -3; i <= 3; i++) {
      dateList.push(center.add(i, "day"));
    }

    const startRange = dateList[0].format("YYYY-MM-DD");
    const endRange = dateList[6].format("YYYY-MM-DD");

    const [posts] = await promisePool.query(
      `
      SELECT
        hp_day_no,
        hp_title,
        hp_content,
        hp_is_makeup
      FROM hundred_post
      WHERE hp_mh_id = ?
        AND hp_day_no BETWEEN
          DATEDIFF(?, ?) + 1
          AND DATEDIFF(?, ?) + 1
      `,
      [
        mhId,
        startRange,
        mission.mh_cycle_start,
        endRange,
        mission.mh_cycle_start
      ]
    );

    const postMap = {};
    posts.forEach(p => {
      postMap[p.hp_day_no] = p;
    });

    const items = dateList.map(d => {
      const dateStr = d.format("YYYY-MM-DD");

      if (d.isBefore(cycleStart)) {
        return {
          date: dateStr,
          dayNo: null,
          status: "OUT_OF_CYCLE",
          title: null,
          content: null
        };
      }

      const dayNo = d.diff(cycleStart, "day") + 1;
      const post = postMap[dayNo];

      if (post) {
        return {
          date: dateStr,
          dayNo,
          status: post.hp_is_makeup ? "MAKEUP" : "WRITTEN",
          title: post.hp_is_makeup ? null : post.hp_title,
          content: post.hp_is_makeup ? null : post.hp_content
        };
      }

      return {
        date: dateStr,
        dayNo,
        status: "ABSENT",
        title: null,
        content: null
      };
    });

    res.json({
      centerDate: centerDateStr,
      items
    });

  } catch (err) {
    console.error("getHundredDetail error:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};