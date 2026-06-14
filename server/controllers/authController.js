//실제 로그인 로직 처리
const { pool, promisePool } = require('../config/db');
const bcrypt = require('bcrypt'); 
const jwt = require('jsonwebtoken');
const sanitizeInput = require("../utils/sanitizeInput");

//로그인
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: '이메일과 비밀번호를 입력하세요.' });
  }

  try {
    const [rows] = await pool.promise().query(
      "SELECT * FROM dotusers WHERE u_email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "이메일 또는 비밀번호가 일치하지 않습니다." });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.u_passwd);
    if (!isMatch) {
      return res.status(401).json({ message: "이메일 또는 비밀번호가 일치하지 않습니다." });
    }

    // JWT 토큰 발급
    const payload = {
      id: user.u_idx,
      email: user.u_email,
      nickname: user.u_nicknm,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES || "1d",
    });

    const sanitizedUser = {
      u_idx: user.u_idx,
      u_email : user.u_email,
    };

    res.status(200).json({
      message: "로그인 성공",
      token,
      user: sanitizedUser,
    });
  } catch (err) {
    console.error("로그인 오류:", err);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }

};

//이메일 중복 확인
exports.checkEmail = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: '이메일을 입력해주세요'
    });
  }

  try {
    const [rows] = await promisePool.query(
      'SELECT EXISTS(SELECT 1 FROM dotusers WHERE u_email = ?) as is_duplicate',
      [email]
    );

    const isDuplicate = rows[0].is_duplicate === 1;

    res.json({
      success: true,
      available: !isDuplicate,
      message: isDuplicate ? '이미 사용 중인 이메일이에요' : '사용 가능한 이메일입니다'
    });

  } catch (error) {
    console.error('이메일 중복 체크 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다'
    });
  }
};

//아이디 중복 확인
exports.checkId = async (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
    });
  }

  try {
    const [rows] = await promisePool.query(
      'SELECT EXISTS(SELECT 1 FROM dotusers WHERE u_custom_id = ?) as is_duplicate',
      [id]
    );

    const isDuplicate = rows[0].is_duplicate === 1;

    res.json({
      success: true,
      available: !isDuplicate,
    });

  } catch (error) {
    console.error('아이디 중복 체크 오류:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다'
    });
  }
};

//회원가입
exports.signUpUser = async (req, res) => {
  const cleanBody = sanitizeInput(req.body); //모든 필드 정화
  const { email, nickname, customId, password, profileImage, keywords, weekTime } = cleanBody;

  if (!email || !nickname || !customId || !password) {
    return res.status(400).json({
      success: false,
      message: '필수 정보를 모두 입력해주세요'
    });
  }


  if (!keywords || keywords.length === 0 || keywords.length > 5) {
    return res.status(400).json({
      success: false,
      message: '키워드는 1개 이상 5개 이하로 선택해주세요'
    });
  }

  const connection = await promisePool.getConnection();

  try {
    await connection.beginTransaction();

    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      `INSERT INTO dotusers 
       (u_custom_id, u_nicknm, u_email, u_passwd, u_login_type, u_profile, u_week_time) 
       VALUES (?, ?, ?, ?, 'local', ?, ?)`,
      [customId, nickname, email, hashedPassword, profileImage || '', weekTime || 0]
    );

    const userId = userResult.insertId;

    for (const keyword of keywords) {
      await connection.query(
        'INSERT INTO users_keyword (uk_u_id, uk_word) VALUES (?, ?)',
        [userId, keyword]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: '회원가입이 완료되었습니다',
      userId: userId
    });

  } catch (error) {
    await connection.rollback();
    console.error('회원가입 오류:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: '이미 사용 중인 이메일 또는 아이디입니다'
      });
    }

    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다'
    });

  } finally {
    connection.release();
  }
};