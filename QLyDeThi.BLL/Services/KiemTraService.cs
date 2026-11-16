
using QLyDeThi.DAL.Repositories;

namespace QLyDeThi.BLL.Services
{
    public class KiemTraService
    {
        private readonly KiemTraRepository _repository;

        public KiemTraService(KiemTraRepository repository)
        {
            _repository = repository;
        }

        public async Task<bool> KiemTraKetNoiAsync()
        {
            return await _repository.KiemTraKetNoiAsync();
        }
    }
}
