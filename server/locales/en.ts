export default {
  translation: {
    appName: 'Task Manager',
    validation: {
      required: 'Must not be empty',
      users: {
        emailFormat: 'Wrong email format',
        emailTaken: 'This email is already registered',
        passwordLength: 'Must be at least 3 characters',
      },
      statuses: {
        nameTaken: 'This name already exists',
      },
    },
    flash: {
      session: {
        create: {
          success: 'You are logged in',
          error: 'Wrong email or password',
        },
        delete: {
          success: 'You are logged out',
        },
      },
      users: {
        create: {
          error: 'Failed to register',
          success: 'User registered successfully',
        },
        edit: {
          success: 'Data updated',
          error: 'Failed to update the data',
        },
        remove: {
          success: 'User deleted successfully',
          error: 'Failed to delete user',
        },
        accessDenied: 'Access denied',
      },
      statuses: {
        create: {
          success: 'Status created successfully',
        },
        update: {
          success: 'Status updated successfully',
        },
        remove: {
          success: 'Status deleted successfully',
          error: 'Failed to delete status',
        },
      },
      tasks: {
        create: {
          success: 'Task created successfully',
        },
        update: {
          success: 'Task updated successfully',
        },
        remove: {
          success: 'Task deleted successfully',
          error: 'Failed to delete the task',
        },
      },
      labels: {
        create: {
          success: 'Label created successfully',
        },
        update: {
          success: 'Label updated successfully',
        },
        remove: {
          success: 'Label deleted successfully',
          error: 'Failed to delete Label',
        },
      },
      authError: 'Access denied! Please login',
    },
    layouts: {
      application: {
        users: 'Users',
        statuses: 'Statuses',
        labels: 'Labels',
        tasks: 'Tasks',
        signIn: 'Login',
        signUp: 'Register',
        signOut: 'Logout',
      },
    },
    views: {
      session: {
        new: {
          signIn: 'Login',
          submit: 'Login',
        },
      },
      users: {
        id: 'ID',
        fullName: 'Full name',
        email: 'Email',
        createdAt: 'Created at',
        actions: 'Actions',
        titles: {
          index: 'Users',
          edit: 'Edit user',
        },
        buttons: {
          edit: 'Update',
          remove: 'Remove',
        },
        form: {
          firstName: 'First name',
          lastName: 'Last name',
          email: 'Email',
          password: 'Password',
        },
        new: {
          submit: 'Register',
          signUp: 'Register',
        },
        edit: {
          header: 'Edit user',
        },
      },
      welcome: {
        index: {
          description:
            'A task tracker for managing tasks with users, statuses and labels. Built with Fastify, TypeScript and Drizzle ORM, covered by tests, runs in Docker and reports errors to Sentry.',
          featuresTitle: 'Features',
          features: [
            'Sign up and sign in, cookie-based sessions',
            'CRUD for users, statuses, labels and tasks',
            'Filter tasks by status, assignee, label and author',
            'Russian and English interface',
            'Error tracking with Sentry',
          ],
        },
      },
      statuses: {
        id: 'ID',
        name: 'Name',
        createdAt: 'Created at',
        actions: 'Actions',
        titles: {
          index: 'Statuses',
          new: 'Create status',
          edit: 'Edit status',
        },
        buttons: {
          create: 'Create status',
          edit: 'Update',
          remove: 'Remove',
          submit: 'Submit',
        },
        form: {
          name: 'Name',
        },
      },
      tasks: {
        id: 'ID',
        name: 'Name',
        status: 'Status',
        creator: 'Author',
        executor: 'Executor',
        createdAt: 'Created at',
        actions: 'Actions',
        titles: {
          index: 'Tasks',
          new: 'Create task',
          edit: 'Edit task',
        },
        buttons: {
          create: 'Create task',
          edit: 'Edit',
          remove: 'Delete',
          submit: 'Submit',
          filter: 'Filter',
        },
        form: {
          name: 'Name',
          description: 'Description',
          status: 'Status',
          label: 'Label',
          creator: 'Only my tasks',
          executor: 'Executor',
        },
        one: {
          creator: 'Author',
          executor: 'Executor',
          createdAt: 'Created at',
        },
      },
      labels: {
        id: 'ID',
        name: 'Name',
        createdAt: 'Created at',
        actions: 'Actions',
        titles: {
          index: 'Labels',
          new: 'Create label',
          edit: 'Edit label',
        },
        buttons: {
          create: 'Create label',
          edit: 'Update',
          remove: 'Remove',
          submit: 'Submit',
        },
        form: {
          name: 'Name',
        },
      },
    },
  },
};
