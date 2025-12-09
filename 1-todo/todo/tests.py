
from django.test import TestCase
from django.urls import reverse
from .models import Todo

class ToDoItemTests(TestCase):

    def test_view_todo_list(self):
        """
        Tests that the to-do list page loads and displays a to-do item.
        """
        Todo.objects.create(title="Test To-Do", description="A test to-do item.")
        response = self.client.get(reverse('todo_list'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Test To-Do")

    def test_view_todo_list_empty(self):
        """
        Tests that the to-do list page displays a message when there are no to-do items.
        """
        response = self.client.get(reverse('todo_list'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "No to-do items found.")

    def test_create_todo_item(self):
        """
        Tests that a new to-do item can be created.
        """
        response = self.client.post(reverse('todo_create'), {'title': 'New To-Do', 'description': 'A new to-do item.'})
        self.assertEqual(response.status_code, 302)  # Should redirect to the list
        self.assertTrue(Todo.objects.filter(title='New To-Do').exists())

    def test_update_todo_item(self):
        """
        Tests that a to-do item can be marked as completed.
        """
        todo = Todo.objects.create(title="Test To-Do", description="A test to-do item.")
        response = self.client.post(reverse('todo_update', args=[todo.id]), {
            'title': todo.title,
            'description': todo.description,
            'due_date': todo.due_date or '',
            'completed': True
        })
        self.assertEqual(response.status_code, 302)  # Should redirect to the list
        todo.refresh_from_db()
        self.assertTrue(todo.completed)

    def test_delete_todo_item(self):
        """
        Tests that a to-do item can be deleted.
        """
        todo = Todo.objects.create(title="Test To-Do", description="A test to-do item.")
        response = self.client.post(reverse('todo_delete', args=[todo.id]))
        self.assertEqual(response.status_code, 302)  # Should redirect to the list
        self.assertFalse(Todo.objects.filter(id=todo.id).exists())
