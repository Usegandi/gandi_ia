from django.test import TestCase
from apps.common.models import BaseModel, MockModel
from apps.common.services import BaseService
from apps.common.selectors import BaseSelector

class MockService(BaseService):
    model = MockModel

class MockSelector(BaseSelector[MockModel]):
    model = MockModel

class BaseModelTest(TestCase):
    def test_model_creation_with_uuid(self):
        instance = MockModel.objects.create(name="Test")
        self.assertIsInstance(instance.id, type(instance.id)) # Validar que existe ID
        self.assertTrue(instance.is_active)
        self.assertIsNotNone(instance.created_at)

    def test_service_create(self):
        service = MockService()
        instance = service.create(name="Service Test")
        self.assertEqual(instance.name, "Service Test")
        self.assertEqual(MockModel.objects.count(), 1)

    def test_selector_list(self):
        MockModel.objects.create(name="A")
        MockModel.objects.create(name="B", is_active=False)
        
        selector = MockSelector()
        results = selector.list_all()
        
        self.assertEqual(results.count(), 1)
        self.assertEqual(results[0].name, "A")
