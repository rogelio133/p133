using DataAccess.Repository.IRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Models;
using Service;
using System.Linq.Expressions;
using System.Security.Claims;
using Utility;

namespace Website.Areas.Admin.Controllers
{
    [Area("Admin")]
    public class UserController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;

        public UserController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }


        public IActionResult Index()
        {
            return View();
        }


        #region apicalls

        [HttpGet]
        [Authorize]
        public IActionResult GetAll(int page, int limit)
        //public IActionResult GetAll(string? fechaDesde, string? fechaHasta, string codigo, string paciente, string medico, int page, int limit)
        {
            try
            {
                Expression<Func<ApplicationUser, bool>>? filter = null;

                var pagedProducts = _unitOfWork.ApplicationUser.GetPaged(
                    pageNumber: page,
                    pageSize: limit,
                    filter: filter,
                    orderBy: q => q.OrderByDescending(p => p.Name)
                );


                var result = new
                {
                    success = true,
                    results = pagedProducts.Items,
                    total = pagedProducts.TotalRecords,
                    page = pagedProducts.PageNumber,
                    totalPages = pagedProducts.TotalPages
                };


                return Json(result);
            }
            catch (Exception ex)
            {

                var result = new
                {
                    success = false,
                    error = ex.Message
                };


                return Json(result);
            }


        }



        #endregion
    }
}
