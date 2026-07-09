const express = require("express");

const app = express();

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

app.listen(3000, () => {
    console.log("Server started on port 3000");
});