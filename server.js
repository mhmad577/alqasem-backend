const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect('mongodb://localhost:27017/alqasem_pro')
    .then(() => console.log('✅ DB Connected'));

const UserSchema = new mongoose.Schema({
    name: String, email: { type: String, unique: true }, password: String,
    balance: { type: Number, default: 0 }, isAdmin: { type: Boolean, default: false }
});
const User = mongoose.model('User', UserSchema);

app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashed = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashed });
        await user.save();
        res.json({ msg: '✅ OK' });
    } catch (err) { res.status(400).json({ msg: 'Error' }); }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ msg: 'Error' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ msg: 'Error' });
    const token = jwt.sign({ id: user._id }, 'secret', { expiresIn: '7d' });
    res.json({ token, user });
});

app.listen(3000, () => console.log('🚀 Server running on 3000'));
