const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, User } = require('./db');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.post('/api/signup', async (req, res) => {
    try {
        const { 
            email, 
            password, 
            firstName, 
            lastName, 
            nickname, 
            phone, 
            dateOfBirth, 
            gender, 
            country, 
            receiveOffers 
        } = req.body;

        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: existingUser.email === email ? 
                    "Email đã được sử dụng!" : 
                    "Số điện thoại đã được sử dụng!"
            });
        }

        // Tạo user 
        const newUser = new User({
            email,
            password,
            firstName,
            lastName,
            nickname,
            phone,
            dateOfBirth,
            gender,
            country,
            receiveOffers: receiveOffers !== undefined ? receiveOffers : true
        });

        const savedUser = await newUser.save();

        res.status(201).json({
            success: true,
            message: "🎉 Đăng ký thành công!",
            user: {
                id: savedUser._id,
                email: savedUser.email,
                nickname: savedUser.nickname,
                firstName: savedUser.firstName
            }
        });

    } catch (error) {
        console.error("❌ Lỗi đăng ký:", error);
        res.status(500).json({ 
            success: false, 
            message: "Lỗi server, vui lòng thử lại sau!" 
        });
    }
});

//login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: "Vui lòng nhập email và mật khẩu" 
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ 
                success: false, 
                message: "Email hoặc mật khẩu không đúng" 
            });
        }

        if (user.password !== password) {
            return res.status(400).json({ 
                success: false, 
                message: "Email hoặc mật khẩu không đúng" 
            });
        }

        res.json({
            success: true,
            message: "Đăng nhập thành công!",
            user: {
                id: user._id,
                email: user.email,
                nickname: user.nickname,
                firstName: user.firstName,
                lastName: user.lastName
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
});