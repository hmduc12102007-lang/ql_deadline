import express from "express";
import { db } from "./db";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("SERVER MỚI ĐÃ CHẠY");
});

//CREATE TASK

app.post("/tasks", async (req, res) => {

    console.log("========== POST /tasks ==========");
    console.log(req.body);

    try {

        const {
            title,
            description,
            status,
            priority,
            deadline
        } = req.body;

        if (!title || !deadline) {
            return res.status(400).json({
                message: "Thiếu title hoặc deadline"
            });
        }

        const result = await db.query(
            `
            INSERT INTO task
            (
                title,
                description,
                status,
                priority,
                deadline
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5
            )
            RETURNING *;
            `,
            [
                title,
                description,
                status,
                priority,
                deadline
            ]
        );

        console.log("Insert thành công");
        console.log(result.rows[0]);

        res.status(201).json(result.rows[0]);

    }
    catch (error: any) {

        console.error("========== SQL ERROR ==========");
        console.error(error);

        res.status(500).json({
            message: error.message,
            detail: error
        });

    }

});

// GET ALL TASKS

app.get("/tasks", async (req, res) => {
  try {

    const result = await db.query(`
      SELECT
        task_id,
        title,
        description,
        status,
        priority,
        deadline,
        deadline - CURRENT_DATE AS days_left
      FROM task
      ORDER BY task_id;
    `);

    res.json(result.rows);

  } catch (error: any) {

    console.error(error.message);

    res.status(500).json([]);

  }
});

/* ==========================
   GET TASK BY ID
========================== */

app.get("/tasks/:id", async (req, res) => {
  try {

    const { id } = req.params;

    const result = await db.query(
      `
      SELECT
        task_id,
        title,
        description,
        status,
        priority,
        deadline,
        deadline - CURRENT_DATE AS days_left
      FROM task
      WHERE task_id = $1;
      `,
      [id]
    );

    res.json(result.rows);

  } catch (error: any) {

    console.error(error.message);

    res.status(500).json([]);

  }
});

/* ==========================
   UPDATE TASK
========================== */

app.put("/tasks/:id", async (req, res) => {
  try {

    const { id } = req.params;

    const {
      title,
      description,
      status,
      priority,
      deadline
    } = req.body;

    if (!title || !deadline) {
      return res.status(400).json([]);
    }

    const result = await db.query(
      `
      UPDATE task
      SET
        title = $1,
        description = $2,
        status = $3,
        priority = $4,
        deadline = $5
      WHERE task_id = $6
      RETURNING *;
      `,
      [
        title,
        description,
        status,
        priority,
        deadline,
        id
      ]
    );

    res.json(result.rows);

  } catch (error: any) {

    console.error(error.message);

    res.status(500).json([]);

  }
});

/* ==========================
   DELETE TASK
========================== */

app.delete("/tasks/:id", async (req, res) => {
  try {

    const { id } = req.params;
    const type = req.query.type;


    if (type == 'soft') {
      await db.query(
        `
        Update Task
        Set
        is_deleted = $1
        WHERE task_id= $2
        RETURNING *;
        `,
        [
          true,
          id
        ]
      )
    } 
    else {
        await db.query(
        `
        DELETE FROM task
        WHERE task_id = $1
        RETURNING *;
        `,
        [id]
      );
    }

    res.status(200);

  } catch (error: any) {

    console.error(error.message);

    res.status(500).json({
      "message" : error
    });

  }
});

/* ==========================
   DELETE ALL TASKS
========================== */

app.delete("/tasks", async (req, res) => {
  try {

    await db.query(`
      TRUNCATE TABLE task RESTART IDENTITY;
    `);

    res.json([]);

  } catch (error: any) {

    console.error(error.message);

    res.status(500).json([]);

  }
});

/* ==========================
   START SERVER
========================== */

app.listen(3000, () => {
  console.log("Server chạy tại http://localhost:3000");
});