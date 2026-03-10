const express = require('express');
const Imap = require('imap');
const app = express();
app.use(express.json());

app.post('/maviok', (req, res) => {
    const { uid } = req.body;
    if (!uid) return res.status(400).send("UID eksik");

    const imap = new Imap({
        user: process.env.IMAP_USER,
        password: process.env.IMAP_PASSWORD,
        host: process.env.IMAP_HOST,
        port: 993,
        tls: true
    });

    imap.once('ready', () => {
        imap.openBox('INBOX', false, (err, box) => {
            if (err) throw err;
            imap.addFlags(uid, ['\\Answered'], (err) => {
                if (err) {
                    console.log(err);
                    return res.status(500).send("Ok koyamadık");
                }
                console.log("Mavi ok eklendi, gorev tamam! UID: " + uid);
                imap.end();
                res.send("Basarili");
            });
        });
    });

    imap.once('error', (err) => {
        console.log("IMAP Hatasi: ", err);
        res.status(500).send("Baglanti hatasi");
    });

    imap.connect();
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('Mavi Ok Servisi Pusuya Yatti...'));
