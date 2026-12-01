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
      authError: 'Доступ запрещён! Пожалуйста, авторизируйтесь.',
    },
    layouts: {
      application: {
        users: 'Пользователи',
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
        email: 'Email',
        createdAt: 'Дата создания',
        actions: 'Действия',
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
          hello: 'Привет от Хекслета!',
          description: 'Практические курсы по программированию',
          more: 'Узнать Больше',
        },
      },
    },
  },
};
