const db = require("../config/db")

exports.login = async (req, res) => {

    const { username, password } = req.body

    try {

        const result = await db.query(
            "SELECT * FROM users WHERE username=$1 AND password=$2",
            [username, password]
        )

        if (result.rows.length > 0) {

            res.json({
                status: "success",
                role: result.rows[0].role
            })

        } else {

            res.json({
                status: "failed"
            })
        }

    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "server error" })
    }
}