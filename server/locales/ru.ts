export default {
  translation: {
    appName: 'Менеджер задач',
    validation: {
      required: 'Не должно быть пустым',
      users: {
        emailFormat: 'Неверный формат email',
        emailTaken: 'Этот email уже зарегистрирован',
        passwordLength: 'Не меньше 3 символов',
      },
      statuses: {
        nameTaken: 'Такое название уже используется',
      },
    },
    flash: {
      session: {
        create: {
          success: 'Вы залогинены',
          error: 'Неправильный емейл или пароль',
        },
        delete: {
          success: 'Вы разлогинены',
        },
      },
      users: {
        create: {
          error: 'Не удалось зарегистрировать',
          success: 'Пользователь успешно зарегистрирован',
        },
        edit: {
          success: 'Данные обновлены',
          error: 'Не получилось обновить данные',
        },
        remove: {
          success: 'Пользователь успешно удалён',
          error: 'Не удалось удалить пользователя',
        },
        accessDenied: 'Доступ запрещен',
      },
      statuses: {
        create: {
          success: 'Статус успешно создан',
        },
        update: {
          success: 'Статус успешно изменён',
        },
        remove: {
          success: 'Статус успешно удалён',
          error: 'Не удалось удалить статус',
        },
      },
      tasks: {
        create: {
          success: 'Задача успешно создана',
        },
        update: {
          success: 'Задача успешно изменена',
        },
        remove: {
          success: 'Задача успешно удалена',
          error: 'Не удалось удалить задачу',
        },
      },
      labels: {
        create: {
          success: 'Метка успешно создана',
        },
        update: {
          success: 'Метка успешно изменена',
        },
        remove: {
          success: 'Метка успешно удалена',
          error: 'Не удалось удалить метку',
        },
      },
      authError: 'Доступ запрещён! Пожалуйста, авторизируйтесь.',
    },
    layouts: {
      application: {
        users: 'Пользователи',
        statuses: 'Статусы',
        labels: 'Метки',
        tasks: 'Задачи',
        signIn: 'Вход',
        signUp: 'Регистрация',
        signOut: 'Выход',
      },
    },
    views: {
      session: {
        new: {
          signIn: 'Вход',
          submit: 'Войти',
        },
      },
      users: {
        id: 'ID',
        fullName: 'Полное имя',
        email: 'Email',
        createdAt: 'Дата создания',
        actions: 'Действия',
        titles: {
          index: 'Пользователи',
          edit: 'Изменение пользователя',
        },
        buttons: {
          edit: 'Изменить',
          remove: 'Удалить',
        },
        form: {
          firstName: 'Имя',
          lastName: 'Фамилия',
          email: 'Email',
          password: 'Пароль',
        },
        new: {
          submit: 'Сохранить',
          signUp: 'Регистрация',
        },
        edit: {
          header: 'Изменение пользователя',
        },
      },
      welcome: {
        index: {
          description:
            'Таск-трекер для учёта задач с пользователями, статусами и метками. Построен на Fastify, TypeScript и Drizzle ORM, покрыт тестами, работает в Docker и отправляет ошибки в Sentry.',
          featuresTitle: 'Возможности',
          features: [
            'Регистрация и вход, сессии на cookie',
            'CRUD для пользователей, статусов, меток и задач',
            'Фильтрация задач по статусу, исполнителю, метке и автору',
            'Интерфейс на русском и английском',
            'Отслеживание ошибок в Sentry',
          ],
        },
      },
      statuses: {
        id: 'ID',
        name: 'Наименование',
        createdAt: 'Дата создания',
        actions: 'Действия',
        titles: {
          index: 'Статусы',
          new: 'Создание статуса',
          edit: 'Изменение статуса',
        },
        buttons: {
          create: 'Создать статус',
          edit: 'Изменить',
          remove: 'Удалить',
          submit: 'Создать',
        },
        form: {
          name: 'Наименование',
        },
      },
      tasks: {
        id: 'ID',
        name: 'Наименование',
        status: 'Статус',
        creator: 'Автор',
        executor: 'Исполнитель',
        createdAt: 'Дата создания',
        actions: 'Действия',
        titles: {
          index: 'Задачи',
          new: 'Создание задачи',
          edit: 'Изменение задачи',
        },
        buttons: {
          create: 'Создать задачу',
          edit: 'Изменить',
          remove: 'Удалить',
          submit: 'Готово',
          filter: 'Показать',
        },
        form: {
          name: 'Наименование',
          description: 'Описание',
          status: 'Статус',
          label: 'Метка',
          creator: 'Только мои задачи',
          executor: 'Исполнитель',
        },
        one: {
          creator: 'Автор',
          executor: 'Исполнитель',
          createdAt: 'Дата создания',
        },
      },
      labels: {
        id: 'ID',
        name: 'Наименование',
        createdAt: 'Дата создания',
        actions: 'Действия',
        titles: {
          index: 'Метки',
          new: 'Создание метки',
          edit: 'Изменение метки',
        },
        buttons: {
          create: 'Создать метку',
          edit: 'Изменить',
          remove: 'Удалить',
          submit: 'Создать',
        },
        form: {
          name: 'Наименование',
        },
      },
    },
  },
};
