const {getAll } = require("../pkg/user/userSchema");

exports.getUsers = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ error: "Forbidden - samo admin ima pristap!" });
             
        }
const users = await getAll();
        return res.status(200).json({ status: "success", data: users });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};