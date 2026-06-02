import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const ivan = await prisma.user.create({
    data: {
      firstName: 'Иван',
      lastName: 'Петров',
      middleName: 'Сергеевич',
      login: 'ivan',
      passwordHash,
    },
  });

  const alex = await prisma.user.create({
    data: {
      firstName: 'Алексей',
      lastName: 'Смирнов',
      login: 'alex',
      passwordHash,
      managerId: ivan.id,
    },
  });

  const maria = await prisma.user.create({
    data: {
      firstName: 'Мария',
      lastName: 'Козлова',
      middleName: 'Андреевна',
      login: 'maria',
      passwordHash,
      managerId: ivan.id,
    },
  });

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 5);
  const future = new Date(today);
  future.setDate(future.getDate() + 20);

  const tasks = [
    {
      title: 'Подготовить квартальный отчёт',
      description: 'Собрать метрики по отделу за Q1',
      dueDate: today,
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
      creatorId: ivan.id,
      assigneeId: ivan.id,
    },
    {
      title: 'Согласовать бюджет на маркетинг',
      description: 'Отправить на согласование до пятницы',
      dueDate: tomorrow,
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      creatorId: ivan.id,
      assigneeId: alex.id,
    },
    {
      title: 'Обновить документацию API',
      description: 'Актуализировать swagger и примеры',
      dueDate: nextWeek,
      priority: TaskPriority.LOW,
      status: TaskStatus.TODO,
      creatorId: ivan.id,
      assigneeId: maria.id,
    },
    {
      title: 'Провести code review',
      description: 'PR #142 по модулю авторизации',
      dueDate: yesterday,
      priority: TaskPriority.HIGH,
      status: TaskStatus.TODO,
      creatorId: ivan.id,
      assigneeId: alex.id,
    },
    {
      title: 'Настроить CI pipeline',
      description: 'Добавить линтеры и тесты в GitHub Actions',
      dueDate: future,
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.DONE,
      creatorId: alex.id,
      assigneeId: alex.id,
    },
    {
      title: 'Встреча с клиентом',
      description: 'Демо нового функционала',
      dueDate: tomorrow,
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
      creatorId: maria.id,
      assigneeId: maria.id,
    },
    {
      title: 'Исправить баг в форме логина',
      description: 'Некорректное сообщение об ошибке',
      dueDate: today,
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.CANCELLED,
      creatorId: ivan.id,
      assigneeId: maria.id,
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }

  console.log('Seed completed: ivan, alex, maria / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
