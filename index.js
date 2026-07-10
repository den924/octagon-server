const db = require("./db");

const express = require("express");

const TelegramBot = require("node-telegram-bot-api");

const app = express();

const token = "8807005391:AAGvwItKG8YjlvvUakCaH8c7gTwBnfxqwAs";

const bot = new TelegramBot(token, {
    polling: true
});

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "Привет, октагон!"
    );
});

bot.onText(/\/help/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "Доступные команды:\n\n" +
        "/site - сайт Октагона\n" +
        "/creator - создатель бота\n" +
        "/randomItem - случайный предмет\n" +
        "/deleteItem ID - удалить предмет\n" +
        "/getItemByID ID - получить предмет по ID"
    );
});

bot.onText(/\/site/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "https://octagon-students.ru/about"
    );
});

bot.onText(/\/creator/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "Белогубцев Даниил"
    );
});

bot.onText(/\/randomItem/, (msg) => {
    db.query(
        "SELECT * FROM Items ORDER BY RAND() LIMIT 1",
        (err, rows) => {
            if (err || rows.length === 0) {
                return bot.sendMessage(
                    msg.chat.id,
                    "Ошибка"
                );
            }
            const item = rows[0];
            bot.sendMessage(
                msg.chat.id,
                `(${item.id}) - ${item.name}: ${item.desc}`
            );
        }
    );
});

bot.onText(/\/deleteItem (.+)/, (msg, match) => {
    const id = Number(match[1]);
    if (isNaN(id)) {
        return bot.sendMessage(
            msg.chat.id,
            "Ошибка"
        );
    }
    db.query(
        "DELETE FROM Items WHERE id=?",
        [id],
        (err, result) => {
            if (err) {
                return bot.sendMessage(
                    msg.chat.id,
                    "Ошибка"
                );
            }
            if (result.affectedRows === 0) {
                return bot.sendMessage(
                    msg.chat.id,
                    "Ошибка"
                );
            }
            bot.sendMessage(
                msg.chat.id,
                "Удачно"
            );
        }
    );
});

bot.onText(/\/getItemByID (.+)/, (msg, match) => {
    const id = Number(match[1]);
    if (isNaN(id)) {
        return bot.sendMessage(
            msg.chat.id,
            "Ошибка"
        );
    }
    db.query(
        "SELECT * FROM Items WHERE id=?",
        [id],
        (err, rows) => {
            if (err || rows.length === 0) {
                return bot.sendMessage(
                    msg.chat.id,
                    "Ошибка"
                );
            }
            const item = rows[0];
            bot.sendMessage(
                msg.chat.id,
                `(${item.id}) - ${item.name}: ${item.desc}`
            );
        }
    );
});

// Главная страница
app.get("/", (req, res) => {
    res.send("<h1>Привет, Октагон!</h1>");
});

// static
app.get("/static", (req, res) => {
    res.json({
        header: "Hello",
        body: "Octagon NodeJS Test"
    });
});

// dinamic
app.get("/dynamic", (req, res) => {

    const a = Number(req.query.a);
    const b = Number(req.query.b);
    const c = Number(req.query.c);

    if (req.query.a === undefined || req.query.b === undefined || req.query.c === undefined || isNaN(a) || isNaN(b) || isNaN(c)
    ) {
        return res.json({
            header: "Error"
        });
    }

    const result = (a * b * c) / 3;

    res.json({
        header: "Calculated",
        body: result.toString()
    });

});

// Получить
app.all("/getAllItems", (req, res) => {
    db.query("SELECT * FROM Items", (err, results) => {
        if (err) return res.json(null);
        res.json(results);
    });
});

// Добавить
app.all("/addItem", (req, res) => {
    const { name, desc } = req.query;
    if (!name || !desc)
        return res.json(null);
    db.query(
        "INSERT INTO Items(name, `desc`) VALUES(?,?)",
        [name, desc],
        (err, result) => {
            if (err)
                return res.json(null);
            db.query(
                "SELECT * FROM Items WHERE id=?",
                [result.insertId],
                (err, rows) => {
                    if (err)
                        return res.json(null);
                    res.json(rows[0]);
                });
        });
});

// Удалить
app.all("/deleteItem", (req, res) => {
    const id = Number(req.query.id);
    if (isNaN(id))
        return res.json(null);
    db.query(
        "SELECT * FROM Items WHERE id=?",
        [id],
        (err, rows) => {
            if (err)
                return res.json(null);
            if (rows.length == 0)
                return res.json({});
            db.query(
                "DELETE FROM Items WHERE id=?",
                [id],
                () => {
                    res.json(rows[0]);
                });
        });
});

// Обновить
app.all("/updateItem", (req, res) => {
    const id = Number(req.query.id);
    const { name, desc } = req.query;
    if (isNaN(id) || !name || !desc)
        return res.json(null);
    db.query(
        "SELECT * FROM Items WHERE id=?",
        [id],
        (err, rows) => {
            if (err)
                return res.json(null);
            if (rows.length == 0)
                return res.json({});
            db.query(
                "UPDATE Items SET name=?, `desc`=? WHERE id=?",
                [name, desc, id],
                (err) => {
                    if (err)
                        return res.json(null);
                    db.query(
                        "SELECT * FROM Items WHERE id=?",
                        [id],
                        (err, rows2) => {
                            if (err)
                                return res.json(null);
                            res.json(rows2[0]);
                        });
                });
        });
});

app.listen(3000, () => {
    console.log("Server started on port 3000");
});